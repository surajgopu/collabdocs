from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from django.core.files.uploadedfile import SimpleUploadedFile
from .models import Document


class DocumentTests(TestCase):

    def setUp(self):
        self.alice = get_user_model().objects.create_user(
            'alice', password='test'
        )

        self.bob = get_user_model().objects.create_user(
            'bob', password='test'
        )

        self.client = APIClient()
        self.client.force_login(self.alice)

        self.doc = self.client.post('/api/documents/').json()
        self.url = f"/api/documents/{self.doc['id']}/"

    # Test 1: Document sharing and permissions
    def test_sharing_and_permissions(self):
        self.client.force_login(self.bob)

        self.assertEqual(
            self.client.get(self.url).status_code, 404
        )

        self.client.force_login(self.alice)

        self.assertEqual(
            self.client.post(
                self.url + 'share/',
                {'username': 'bob'}
            ).status_code, 200
        )

        self.client.force_login(self.bob)

        self.assertEqual(
            self.client.get(self.url).status_code, 200
        )

        self.assertFalse(
            self.client.get(self.url).json()['owned']
        )

        self.assertEqual(
            self.client.post(
                self.url + 'share/',
                {'username': 'alice'}
            ).status_code, 403
        )

    # Test 2: Document saving and revision conflict
    def test_save_and_conflict(self):
        content = {
            'type': 'doc',
            'content': [
                {
                    'type': 'paragraph',
                    'content': [
                        {
                            'type': 'text',
                            'text': 'Hello',
                            'marks': [{'type': 'bold'}]
                        }
                    ]
                }
            ]
        }

        self.assertEqual(
            self.client.patch(
                self.url,
                {
                    'title': 'Notes',
                    'content': content,
                    'revision': 0
                },
                format='json'
            ).status_code, 200
        )

        self.assertEqual(
            self.client.get(self.url).json()['content'],
            content
        )

        self.assertEqual(
            self.client.patch(
                self.url,
                {'title': 'Old', 'revision': 0},
                format='json'
            ).status_code, 409
        )

    # Test 3: File import and validation
    def test_import(self):
        response = self.client.post(
            '/api/documents/import/',
            {
                'file': SimpleUploadedFile(
                    'notes.txt',
                    b'Hello\nWorld'
                )
            }
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()['title'], 'notes')

        self.assertEqual(
            self.client.post(
                '/api/documents/import/',
                {
                    'file': SimpleUploadedFile(
                        'bad.pdf',
                        b'x'
                    )
                }
            ).status_code, 400
        )

    # Test 4: Owner can delete a document
    def test_owner_can_delete(self):
        self.client.force_login(self.alice)

        response = self.client.delete(self.url)

        self.assertEqual(response.status_code, 200)

        self.assertFalse(
            Document.objects.filter(
                pk=self.doc['id']
            ).exists()
        )

        self.assertEqual(
            self.client.get(self.url).status_code, 404
        )

    # Test 5: Shared user cannot delete a document
    def test_shared_user_cannot_delete(self):
        self.client.force_login(self.alice)

        response = self.client.post(
            self.url + 'share/',
            {'username': 'bob'}
        )

        self.assertEqual(response.status_code, 200)

        self.client.force_login(self.bob)

        response = self.client.delete(self.url)

        self.assertEqual(response.status_code, 403)

        self.assertTrue(
            Document.objects.filter(
                pk=self.doc['id']
            ).exists()
        )

    # Test 6: Unrelated user cannot delete a document
    def test_unrelated_user_cannot_delete(self):
        self.client.force_login(self.bob)

        response = self.client.delete(self.url)

        self.assertEqual(response.status_code, 404)

        self.assertTrue(
            Document.objects.filter(
                pk=self.doc['id']
            ).exists()
        )
class RegistrationTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = '/api/register/'

        self.data = {
            'username': 'charlie',
            'password': 'CollabDocs@123',
            'confirm_password': 'CollabDocs@123'
        }

    def test_successful_registration(self):
        response = self.client.post(
            self.url, self.data, format='json'
        )

        self.assertEqual(response.status_code, 201)

        user = get_user_model().objects.get(
            username='charlie'
        )

        self.assertTrue(
            user.check_password('CollabDocs@123')
        )

    def test_duplicate_username(self):
        get_user_model().objects.create_user(
            username='charlie',
            password='Existing@123'
        )

        response = self.client.post(
            self.url, self.data, format='json'
        )

        self.assertEqual(response.status_code, 400)

    def test_password_mismatch(self):
        self.data['confirm_password'] = 'Different@123'

        response = self.client.post(
            self.url, self.data, format='json'
        )

        self.assertEqual(response.status_code, 400)

    def test_missing_fields(self):
        response = self.client.post(
            self.url, {}, format='json'
        )

        self.assertEqual(response.status_code, 400)

    def test_weak_password(self):
        self.data['password'] = '123'
        self.data['confirm_password'] = '123'

        response = self.client.post(
            self.url, self.data, format='json'
        )

        self.assertEqual(response.status_code, 400)

    def test_invalid_username(self):
        self.data['username'] = 'invalid user!'

        response = self.client.post(
            self.url, self.data, format='json'
        )

        self.assertEqual(response.status_code, 400)

    def test_login_after_registration(self):
        response = self.client.post(
            self.url, self.data, format='json'
        )

        self.assertEqual(response.status_code, 201)

        response = self.client.post(
            '/api/session/',
            {
                'username': 'charlie',
                'password': 'CollabDocs@123'
            },
            format='json'
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['username'], 'charlie')