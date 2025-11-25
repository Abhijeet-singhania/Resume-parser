from django.db import migrations, models

class Migration(migrations.Migration):
    dependencies = [
        ('candidates', '0001_initial'),
    ]

    operations = [
        migrations.AlterField(
            model_name='candidate',
            name='confidence_score',
            field=models.FloatField(null=True, default=0.0),
        ),
    ]
