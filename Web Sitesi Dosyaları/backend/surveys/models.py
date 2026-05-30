from django.db import models

class Survey(models.Model):
    title = models.CharField(max_length=255, verbose_name="Anket Başlığı")
    description = models.TextField(blank=True, verbose_name="Anket Açıklaması")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Oluşturulma Tarihi")
    is_active = models.BooleanField(default=True, verbose_name="Aktif mi?")

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = "Anket"
        verbose_name_plural = "Anketler"


class Question(models.Model):
    survey = models.ForeignKey(Survey, on_delete=models.CASCADE, related_name='questions', verbose_name="Anket")
    text = models.CharField(max_length=500, verbose_name="Soru Metni")

    def __str__(self):
        return f"{self.survey.title} - {self.text}"

    class Meta:
        verbose_name = "Soru"
        verbose_name_plural = "Sorular"


class Choice(models.Model):
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='choices', verbose_name="Soru")
    text = models.CharField(max_length=255, verbose_name="Seçenek Metni")
    votes = models.PositiveIntegerField(default=0, verbose_name="Oy Sayısı")

    def __str__(self):
        return f"{self.question.text[:30]}... - {self.text} ({self.votes} oy)"

    class Meta:
        verbose_name = "Seçenek"
        verbose_name_plural = "Seçenekler"
