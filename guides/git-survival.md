<div dir="rtl">

# 🛟 دليل النجاة من Git في 3 دقايق

لو بتستخدم **JS Squad Studio**، زرار **Git Sync** بيعمل الكلام ده كله مكانك بضغطة زر!  
بس لو حابب تفهم اللي بيحصل في التيرمينال (أو تشتغل بإيدك في VS Code)، دول الأوامر اللي هتحتاجهم 99% من الوقت:

---

## ليه مش هيحصل Merge Conflict بينا؟ 🛡️
لأن كل واحد بيعدّل جوه فولدره بس:
- أبو كمال → `squad/abokamal/`
- فاروق → `squad/farouk/`
- باسل → `squad/basel/`

محدش بيعدّل ملفات التاني = **صفر Conflicts!**

---

## الـ 4 أوامر اليومية
</div>

```bash
# 1. قبل ما تبدأ: نزّل أحدث شغل لصحابك
git pull --rebase

# 2. شوف إيه الملفات اللي عدلتها
git status

# 3. احفظ شغلك في فولدرك بس (استبدل abokamal باسم فولدرك)
git add squad/abokamal/
git commit -m "abokamal: solved 01-shawarma-bill"

# 4. ارفع شغلك على GitHub
git push
```

<div dir="rtl">

---

## إسعافات أولية لو Git زعّلك 🚑

| الرسالة اللي طلعتلك | معناها بالمصري | الحل في ثانية |
|---|---|---|
| `rejected - fetch first` | واحد من صحابك رفع كود قبلك وإنت لسه منزلتوش | اعمل `git pull --rebase` وبعدين `git push` |
| `nothing to commit` | مفيش أي تعديل جديد يتحفظ (يا إما نسيت تعمل Save!) | اعمل `Ctrl+S` في الملف وجرّب تاني |
| `Please tell me who you are` | أول مرة تستخدم Git على الجهاز ده | اكتب `git config --global user.name "اسمك"` و `git config --global user.email "ايميلك"` |

</div>
