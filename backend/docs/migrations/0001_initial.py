from django.db import migrations, models
from django.conf import settings
import django.db.models.deletion
class Migration(migrations.Migration):
    initial = True
    dependencies = [migrations.swappable_dependency(settings.AUTH_USER_MODEL)]
    operations = [migrations.CreateModel(name='Document',fields=[('id',models.BigAutoField(primary_key=True,serialize=False)),('title',models.CharField(default='Untitled document',max_length=150)),('content',models.JSONField(default=dict)),('updated_at',models.DateTimeField(auto_now=True)),('revision',models.PositiveIntegerField(default=0)),('owner',models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,related_name='documents',to=settings.AUTH_USER_MODEL)),('shared_with',models.ManyToManyField(blank=True,related_name='shared_documents',to=settings.AUTH_USER_MODEL))])]
