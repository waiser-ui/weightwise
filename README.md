# VitaHue (BMI Tracker)

A small responsive web app for IMS566 (Advanced Web Design Development and Content Management). Users log in, record their weight and height, and watch their BMI change over time.

## Features
- Login and Register (hardcoded demo account + accounts saved in the browser's localStorage), with clear error messages
- Consistent responsive navbar and footer on every page
- Dashboard: latest BMI, category, weight change, BMI scale marker and a Chart.js line chart with the healthy range
- BMI Calculator that validates input and saves records
- Data view 1: My Records table (add/delete)
- Data view 2: Health Guide (BMI category table and tips grid)
- Structured content: page titles, meta description/keywords/author, semantic sections

## Test the login
| Username | Password |
|----------|----------|
| demo     | demo123  |

Or open the Register tab, create an account, then log in. New accounts start with no records.

## Frameworks and libraries
Bootstrap 5.3, Bootstrap Icons, Chart.js 4, Google Fonts (DM Sans, Fraunces). All loaded from CDN.

## Run locally
Open `index.html` in Google Chrome. No build step needed.

## Deploy on GitHub Pages
Push the files to a repository, then Settings > Pages > Deploy from branch > `main` / root.

> Note: authentication is simulated for learning. Passwords are stored in plain text in localStorage, so never reuse a real password.
