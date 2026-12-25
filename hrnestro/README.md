# HRnestro Solution

Website and job portal of HRnestro Solution, an HR consultancy in Kanpur.

- **Job seekers:** Resume Pack ₹99 (ATS check, resume writing, free LinkedIn optimisation) and Career Pack ₹199 (1-to-1 counselling, interview preparation)
- **Job portal:** openings, saved profile, apply, LinkedIn check, application tracker
- **Employers and recruiters:** bulk CV and candidate requests
- **Films:** four explainer videos in English and Hindi

Plain HTML, CSS and JavaScript. There is nothing to install and no server is needed.

## GitHub par live kaise karein

1. ZIP ko extract karein.
2. github.com par **New repository** banayein. Naam `hrnestro`, type **Public**.
3. **Add file > Upload files** dabayein. Extract kiye folder ke **andar ki saari files** select karke daalein, folder ko nahi. Phir **Commit changes**.
4. **Settings > Pages** kholein. Source: **Deploy from a branch**. Branch: `main`, folder: `/ (root)`. **Save** dabayein.
5. Kuch minute baad website yahan khulegi: `https://YOUR-USERNAME.github.io/hrnestro/`

Free GitHub account par Pages ke liye repository **Public** honi chahiye.

## Files

| File | Kaam |
|---|---|
| `index.html` | Poori website |
| `config.js` | Price, phone, email aur WhatsApp. Badlav yahin karein |
| `jobs.js` | Aapki job openings |
| `companies.js` | Badi companies ki list, source aur date ke saath |
| `resume.js` | Resume padhna aur key words milana |
| `student.html` | Student login: meetings, files, LinkedIn, interview questions |
| `admin.html` | Aapka work portal: orders, resume, PDF, Google Meet. Password se khulta hai |
| `app.js`, `app.css`, `jspdf.min.js`, `qrcode.js` | Dono portals ka code |
| `interview.html`, `interview.js`, `questions.js` | Free interview practice, sabke liye |
| `portal.html` | Job portal ka seedha link |
| `*.mp4` | Videos. `-hi` wale Hindi mein hain |
| `*.jpg`, `*.png` | Logo, photo aur video covers |

## Price, phone ya WhatsApp badalna

`config.js` GitHub par kholein, pencil icon dabayein, value badlein, **Commit changes** karein.

| Setting | Kya likhna hai |
|---|---|
| `price`, `careerPrice` | 99 aur 199 |
| `phones`, `email` | Website par dikhne wali jaankari |
| `whatsapp` | `91` + number, bina `+` ya space ke. Abhi 919250227949 laga hai. Khaali karne par WhatsApp button hat jaate hain |
| `leadUrl` | Lead sheet ka web app link, jo `/exec` par khatam hota hai. Khaali ho to forms email se aate hain |
| `leadKey` | Isse na badlein. Yeh Apps Script ke `SITE_KEY` jaisa hona chahiye |
| `upiId` | Khaali rakhein. Payment QR aap enquiry ke baad khud bhejti hain |

## Nayi job daalna

Google Sheet ke **Jobs** tab mein ek row bharein: Work type (On-site, Remote, Hybrid, Field work), Job type, timing, kaam, skills aur benefits. Ek cell mein har point nayi line par likhein (Mac: Option + Enter). Phir Status **Open** karein. Job kuchh minute mein website par aa jaati hai. **Closed** karte hi hat jaati hai. Koi job Open na ho to Job portal website se chhup jaata hai.

## GitHub par kabhi na daalein

Payment cards, UPI QR, UPI ID, customers ke resume, Resume Maker, Job Maker, password.

## Dhyan rakhein

- `leadUrl` bhara ho to har form Google lead sheet mein aata hai aur resume file Google Drive mein. Khaali ho to email se.
- Payment apne bank ya UPI app mein dekhkar hi kaam shuru karein.
- `companies.js` ke numbers har mahine check karein.
- "Login with LinkedIn" ke liye server chahiye. Abhi candidate apna profile link deta hai.
