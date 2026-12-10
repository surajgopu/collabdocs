from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.contrib.auth.validators import UnicodeUsernameValidator
from django.contrib.auth import authenticate, login, logout, get_user_model
from django.db.models import Q, F
from django.utils import timezone
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_protect
from django.http import JsonResponse, FileResponse, Http404
from django.conf import settings
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import Document
import json

@ensure_csrf_cookie
@csrf_protect
def session(request):
    if request.method == 'POST':
        try: data = json.loads(request.body)
        except (ValueError, TypeError): return JsonResponse({'error':'Invalid JSON'},status=400)
        if not isinstance(data,dict): return JsonResponse({'error':'Invalid request'},status=400)
        user = authenticate(request,username=data.get('username'),password=data.get('password'))
        if user is None: return JsonResponse({'error':'Invalid credentials'},status=401)
        login(request,user)
    elif request.method == 'DELETE': logout(request)
    elif request.method != 'GET': return JsonResponse({'error':'Method not allowed'},status=405)
    return JsonResponse({'username':request.user.username if request.user.is_authenticated else None})

def index(request):
    path = settings.BASE_DIR/'static'/'index.html'
    if not path.exists(): raise Http404('Build frontend first or use Vite development server')
    return FileResponse(path.open('rb'),content_type='text/html')

def accessible(user):
    return Document.objects.filter(Q(owner=user)|Q(shared_with=user)).distinct()

def serialize(doc,user):
    return {'id':doc.pk,'title':doc.title,'content':doc.content,'owner':doc.owner.username,'owned':doc.owner_id==user.pk,'shared_with':list(doc.shared_with.values_list('username',flat=True)),'updated_at':doc.updated_at.isoformat(),'revision':doc.revision}

def empty(): return {'type':'doc','content':[{'type':'paragraph'}]}

def valid_content(value):
    if not isinstance(value,dict) or value.get('type')!='doc': return False
    try:
        if len(json.dumps(value))>500000: return False
        def check(node,depth=0):
            if depth>30 or not isinstance(node,dict) or node.get('type') not in {'doc','paragraph','heading','text','bulletList','orderedList','listItem','hardBreak','blockquote','codeBlock','horizontalRule'}: return False
            if 'text' in node and not isinstance(node['text'],str): return False
            marks=node.get('marks',[])
            if not isinstance(marks,list) or any(not isinstance(m,dict) or m.get('type') not in {'bold','italic','underline','strike','code'} for m in marks): return False
            children=node.get('content',[])
            return isinstance(children,list) and all(check(c,depth+1) for c in children)
        return check(value)
    except (TypeError,ValueError,RecursionError): return False

@api_view(['GET','POST'])
def documents(request):
    if request.method=='GET': return Response([serialize(d,request.user) for d in accessible(request.user).order_by('-updated_at')])
    doc=Document.objects.create(owner=request.user,content=empty())
    return Response(serialize(doc,request.user),status=201)

@api_view(['GET', 'PATCH', 'DELETE'])
def detail(request, pk):
    doc = accessible(request.user).filter(pk=pk).first()

    if not doc:
        return Response(
            {'error': 'Document not found'},
            status=404
        )

    # Retrieve document
    if request.method == 'GET':
        return Response(serialize(doc, request.user))

    # Delete document
    if request.method == 'DELETE':

        if doc.owner_id != request.user.pk:
            return Response(
                {'error': 'Only the owner can delete this document'},
                status=403
            )

        doc.delete()

        return Response(
            {'message': 'Document deleted successfully'},
            status=200
        )

    # Update document
    title = request.data.get('title', doc.title)
    content = request.data.get('content', doc.content)

    if (
        not isinstance(title, str)
        or not title.strip()
        or len(title.strip()) > 150
        or not valid_content(content)
    ):
        return Response(
            {'error': 'Invalid title or document content'},
            status=400
        )

    revision = request.data.get('revision')

    if type(revision) is not int:
        return Response(
            {'error': 'Revision required'},
            status=400
        )

    changed = Document.objects.filter(
        pk=pk,
        revision=revision
    ).update(
        title=title.strip(),
        content=content,
        revision=F('revision') + 1,
        updated_at=timezone.now()
    )

    if not changed:
        return Response(
            {'error': 'Document changed elsewhere. Reopen before saving.'},
            status=409
        )

    doc.refresh_from_db()

    return Response(serialize(doc, request.user))

@api_view(['POST'])
def share(request,pk):
    doc=accessible(request.user).filter(pk=pk).first()
    if not doc: return Response({'error':'Document not found'},status=404)
    if doc.owner_id!=request.user.pk: return Response({'error':'Only the owner can share'},status=403)
    username=request.data.get('username')
    if not isinstance(username,str): return Response({'error':'Username required'},status=400)
    user=get_user_model().objects.filter(username=username.strip()).first()
    if not user or user==request.user: return Response({'error':'Choose another existing user'},status=400)
    doc.shared_with.add(user); return Response(serialize(doc,request.user))

@api_view(['POST'])
def upload(request):
    file=request.FILES.get('file')
    if not file or not file.name.lower().endswith('.txt') or file.size>100000: return Response({'error':'Upload a UTF-8 .txt file up to 100 KB'},status=400)
    try: text=file.read().decode('utf-8-sig')
    except UnicodeDecodeError: return Response({'error':'File must be UTF-8 text'},status=400)
    content={'type':'doc','content':[{'type':'paragraph',**({'content':[{'type':'text','text':line}]} if line else {})} for line in text.split('\n')]}
    if not valid_content(content): return Response({'error':'Document too large'},status=400)
    doc=Document.objects.create(owner=request.user,title=file.name[:-4][:150] or 'Imported document',content=content)
    return Response(serialize(doc,request.user),status=201)
@ensure_csrf_cookie
@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    username = request.data.get('username', '')
    password = request.data.get('password', '')
    confirm_password = request.data.get('confirm_password', '')

    if not all(isinstance(value, str) for value in [
        username, password, confirm_password
    ]):
        return Response(
            {'error': 'Invalid registration details'},
            status=400
        )

    username = username.strip()

    if not username or not password or not confirm_password:
        return Response(
            {'error': 'All fields are required'},
            status=400
        )

    if len(username) < 3 or len(username) > 150:
        return Response(
            {'error': 'Username must contain 3 to 150 characters'},
            status=400
        )

    try:
        UnicodeUsernameValidator()(username)
    except ValidationError:
        return Response(
            {'error': 'Username contains invalid characters'},
            status=400
        )

    if password != confirm_password:
        return Response(
            {'error': 'Passwords do not match'},
            status=400
        )

    User = get_user_model()

    if User.objects.filter(username=username).exists():
        return Response(
            {'error': 'Username already exists'},
            status=400
        )

    try:
        validate_password(password, user=User(username=username))
    except ValidationError as e:
        return Response(
            {'error': ' '.join(e.messages)},
            status=400
        )

    try:
        with transaction.atomic():
            user = User.objects.create_user(
                username=username,
                password=password
            )
    except IntegrityError:
        return Response(
            {'error': 'Username already exists'},
            status=400
        )

    return Response(
        {
            'message': 'Account created successfully',
            'username': user.username
        },
        status=201
    )
