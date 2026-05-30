import os
import django

# Set up Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from surveys.models import Survey, Question, Choice

def seed():
    print("Veritabanı anket verileri ekleniyor...")
    
    # Survey 1
    s1, created = Survey.objects.get_or_create(
        title="Şifre Güvenliği Alışkanlıkları",
        description="Kişisel hesaplarınızda kullandığınız şifrelerin ne kadar güvenli olduğunu ve şifre yönetim alışkanlıklarınızı ölçün."
    )
    if created or s1.questions.count() == 0:
        q1 = Question.objects.create(
            survey=s1,
            text="Hesaplarınızda aynı şifreyi birden fazla platformda kullanıyor musunuz?"
        )
        Choice.objects.create(question=q1, text="Hayır, her hesap için tamamen benzersiz ve karmaşık şifreler oluştururum.", votes=45)
        Choice.objects.create(question=q1, text="Evet, ama sadece önemsiz olduğunu düşündüğüm web sitelerinde.", votes=68)
        Choice.objects.create(question=q1, text="Evet, hatırlaması kolay olsun diye neredeyse tüm hesaplarımda aynı şifreyi kullanırım.", votes=27)
        print("- Şifre Güvenliği anketi eklendi.")

    # Survey 2
    s2, created = Survey.objects.get_or_create(
        title="Oltalama (Phishing) Farkındalığı",
        description="Sosyal mühendislik ve sahte SMS/e-posta saldırılarına karşı ne kadar dikkatlisiniz?"
    )
    if created or s2.questions.count() == 0:
        q2 = Question.objects.create(
            survey=s2,
            text="Beklemediğiniz bir kargo şirketinden 'Paketiniz teslim edilemedi, doğrulamak için hemen tıklayın' yazan bir SMS alırsanız ne yaparsınız?"
        )
        Choice.objects.create(question=q2, text="Mesajdaki linke tıklar, kargonun detaylarına bakıp formu doldururum.", votes=14)
        Choice.objects.create(question=q2, text="Kargo firmasının resmi sitesine girip kargo takip numarasını manuel kontrol ederim.", votes=92)
        Choice.objects.create(question=q2, text="SMS'i sahtekarlık şüphesiyle doğrudan siler ve hiçbir işlem yapmam.", votes=53)
        print("- Oltalama Farkındalığı anketi eklendi.")

    # Survey 3
    s3, created = Survey.objects.get_or_create(
        title="Sosyal Mühendislik Testi",
        description="Sosyal medya ve mesajlaşma uygulamaları üzerinden gelen şüpheli talepleri nasıl değerlendiriyorsunuz?"
    )
    if created or s3.questions.count() == 0:
        q3 = Question.objects.create(
            survey=s3,
            text="Yakın bir arkadaşınızın sosyal medya hesabından 'Çok acil paraya ihtiyacım var, şu IBAN'a 1000 TL atabilir misin?' şeklinde bir mesaj alırsanız ilk ne yaparsınız?"
        )
        Choice.objects.create(question=q3, text="Arkadaşıma güvendiğim için hemen parayı belirtilen IBAN adresine gönderirim.", votes=8)
        Choice.objects.create(question=q3, text="Arkadaşımı doğrudan telefonla arayarak durumun gerçekliğini ve hesabın çalınıp çalınmadığını teyit ederim.", votes=114)
        Choice.objects.create(question=q3, text="Hesabın çalındığını varsayıp mesajı görmezden gelirim veya şikayet ederim.", votes=31)
        print("- Sosyal Mühendislik anketi eklendi.")

    print("Seeding tamamlandı!")

if __name__ == '__main__':
    seed()
