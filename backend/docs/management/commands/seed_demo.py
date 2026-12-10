from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
class Command(BaseCommand):
    help='Create two public demo accounts if absent'
    def handle(self,*args,**kwargs):
        for name in ['alice','bob']:
            user,created=get_user_model().objects.get_or_create(username=name)
            if created:
                user.set_password('DemoDocs123!'); user.save()
        self.stdout.write('Demo accounts ready')
