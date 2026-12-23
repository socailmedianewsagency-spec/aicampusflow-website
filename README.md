# AI Campus Flow | Hostinger VPS par Coolify

Is folder ko private Git repo mein rakhein. Purani deployment aur settings ka backup lein.
Coolify mein Dockerfile build pack chunein. Sirf site/ upload karne se email kaam nahi karegi.
App ke liye 1 replica, port 8080 aur /healthz ka GET check rakhein. Domain https://aicampusflow.com hi rahega.
SQLite ke liye ek naya persistent Docker volume acf-leads ko /data par mount karein.
App user 10001 ko is folder mein likhne ki ijazat chahiye. Volume ke baghair app start nahi hogi.
Purana volume disconnect ya delete na karein. App ko doosre server par le jaane se pehle SQLite ka backup lein.

## Email

Coolify mein Production ke runtime variables lagayein. Build ke waqt inhein band rakhein.
Gmail ke liye default SMTP_HOST smtp.gmail.com aur SMTP_PORT 465 hain.
Default SMTP_USER aur SMTP_FROM optisignalspark@gmail.com hain.
Sirf SMTP_PASSWORD mein sender ka Google App Password lagana baqi hai. Isay repo ya chat mein na rakhein.
Agar koi aur sender ho to SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD aur SMTP_FROM us ke mutabiq rakhein.
465 par TLS aur 587 par STARTTLS chalta hai. SMTP_FROM provider ka manzoor shuda address hona chahiye.
Har demo ki details optisignalspark@gmail.com par jayengi. Customer ko alag receipt milti hai.
SMTP_PASSWORD ke baghair request sirf queue mein rahegi.

## Deploy ke baad

Container ke private Terminal mein yeh commands chalti hain.

- python app.py check — SMTP login ki tasdeeq. Email nahi bhejta.
- python app.py status — dono emails ki halat aur aakhri references.
- python app.py show REFERENCE — REFERENCE ki jagah 10 huroof ka code dein. Sirf ijazat wali team ke liye.
- python app.py retry — SMTP sahi karne ke baad pending aur review wali tamam emails queue mein daalein.

Apne control mein doosri email se demo bhejein. Dono inbox mein aik hi reference dekhein.
accepted ka matlab SMTP ne email le li hai. Gmail mein pahunchna alag se check karein.
Nakaam koshish par 1, 5, 15, 60 aur 240 minute baad dobara koshish hoti hai. Phir status review hota hai.
Dono emails accept hone ke baad 30 din purani requests rozana safai mein hat jaati hain.
Unsent requests mehfooz rehti hain. Private volume ka backup aur access control hosting team ki zimmedari hai.
Nayi deployment mein problem ho to purani release restore karein. /data ko mehfooz rakhein.
