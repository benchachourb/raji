# راجع · Raji

صوّر درسك، فيصنع منه بطاقات وكويزًا، ويعيد كل بطاقة قبل أن تنساها. ومعه تمارين الإعلام الآلي للسنة الأولى جامعي.

**جرّبه:** https://benchachourb.github.io/raji/

![راجع](media/raji-ar.webp)

## ماذا يفعل
- يقرأ الصفحات المطبوعة من الصور داخل الهاتف، دون رفعها، ويقرأ خط اليد العربي قراءة تقريبية.
- مراجعة متباعدة (SM-2) تراعي تاريخ الامتحان، وكويز من بطاقاتك.
- 92 نوعًا من التمارين حسب محاور البرنامج الوطني (Licence Informatique)، بأعداد تتغير كل مرة وحل مشروح.
- مسائل طويلة على معطى واحد، واختبارات تجمع كل المحاور بعلامة من 20.

## In English
Turns photos of a lesson into cards and quizzes, and brings each card back before you forget it. It also has first-year computer science exercises, long problems and exams, with step-by-step solutions. No account and no server.

![Raji](media/raji-en.webp)

## التشغيل · Run
```bash
python3 -m http.server   # http://localhost:8000
npm test                 # Node 22, gcc
```
No build step: plain HTML, CSS and JavaScript. Third-party licences are in `ocr/`, `hand/` and `assets/fonts/`.
