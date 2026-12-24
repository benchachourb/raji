<div align="center">

# راجع · Raji

**صوّر درسك، وراجعه قبل أن تنساه**<br>
Turn a lesson into cards and quizzes, and practise first-year computer science

[![Tests](https://github.com/benchachourb/raji/actions/workflows/tests.yml/badge.svg)](https://github.com/benchachourb/raji/actions/workflows/tests.yml)

### [▶ جرّبه الآن · Try it](https://benchachourb.github.io/raji/)

<img src="docs/home.png" width="250" alt="الصفحة الرئيسية"> <img src="docs/circuit.png" width="250" alt="تمرين على دارة UAL"> <img src="docs/exercises.png" width="250" alt="تمارين التحليل واختبار السنة">

</div>

## ماذا يفعل

| | |
|---|---|
| **من الدرس إلى البطاقات** | اكتب الدرس، أو صوّر صفحة مطبوعة أو بخط اليد، أو اقرأه بصوتك |
| **لا تنسى** | مراجعة متباعدة (SM-2) تراعي تاريخ الامتحان، وكويز من بطاقاتك |
| **تمارين** | 92 نوعًا حسب البرنامج الوطني (Licence Informatique)، بأعداد تتغير وحل مشروح |
| **مسائل طويلة** | متتالية أو دالة أو مصفوفة أو دارة أو جدول، وأسئلة متتابعة على المعطى نفسه |
| **اختبارات** | كل المحاور معًا، وعلامة من 20 |
| **خصوصيتك** | بلا حساب وبلا خادم. الصور تُقرأ داخل الهاتف، والإملاء الصوتي يستعمل خدمة المتصفح |

قراءة خط اليد العربي تقريبية وتحتاج تصحيحًا. البطاقات تُصنع بقواعد لغوية، فراجعها قبل حفظها.

## In English

- Cards and quizzes from typed text, photos of printed or handwritten pages, or dictation.
- Spaced repetition (SM-2) that respects the exam date.
- 92 kinds of exercises following the Algerian first-year computer science programme, with step-by-step solutions.
- Long problems, where many questions follow from one sequence, function, matrix, circuit or array.
- Exams over every chapter, marked out of 20.
- No account and no server. Photos are read on the phone; dictation uses the browser's speech service.

## كيف بُني · How it is built

Plain HTML, CSS and JavaScript with no build step. It installs as a PWA and works offline once its files have been saved.

```text
index.html, sw.js      الصفحة والعمل دون إنترنت
src/app.js             الدروس والبطاقات
src/study/             المراجعة المتباعدة والكويز
src/input/             الصور وخط اليد والصوت
src/exercises/         التمارين والمسائل والتصحيح
assets/                التصميم والخطوط
vendor/                Tesseract ونموذج KHATT
tests/                 الاختبارات
```

الاختبارات تحل التمارين بطريقة ثانية انطلاقًا مما يراه الطالب، وتُترجم برامج C بـ gcc وتقارن ما تطبعه بالأجوبة.

## التشغيل · Run

```bash
python3 -m http.server    # http://localhost:8000
npm test                  # Node 22 + gcc
```

## Credits

[Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0) · [ArabicOCR-KHATT](https://huggingface.co/FixFips/arabicocr-khatt) (MIT) · IBM Plex (OFL). Licence files are next to each in `vendor/` and `assets/fonts/`.
