from django.db import models
from django.conf import settings
class Document(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name='documents')
    title = models.CharField(max_length=150,default='Untitled document')
    content = models.JSONField(default=dict)
    shared_with = models.ManyToManyField(settings.AUTH_USER_MODEL,blank=True,related_name='shared_documents')
    updated_at = models.DateTimeField(auto_now=True)
    revision = models.PositiveIntegerField(default=0)
