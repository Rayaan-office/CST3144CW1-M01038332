# CST3144CW1-M01038332-Frontend – After School Classes

This is the front end I built for my CST3144 After School Classes coursework. It is a Vue.js app that gets its lessons from my Express.js back end on Render.

## Links

| What | Link |
|---|---|
| Front end – GitHub repository | https://github.com/Rayaan-office/CST3144CW1-M01038332 |
| Front end – GitHub Pages | https://rayaan-office.github.io/CST3144CW1-M01038332/ |
| Back end – GitHub repository | https://github.com/Rayaan-office/CST3144CW1-Backend-M01038332 |
| Back end – Render (all lessons) | https://cst3144cw1-backend-m01038332.onrender.com/lessons |

## What it does

- Shows all the lessons with their subject, location, price, spaces, image and rating.
- Sorts the lessons by subject, location, price or spaces, in ascending or descending order.
- Searches the lessons as you type, using the back end's `/search` route.
- Shows only one teacher's lessons when you pick a teacher from the dropdown.
- Lets you add lessons to the cart until there are no spaces left, and remove them from the cart.
- Checks the name (letters only) and phone number before the Checkout button works.
- Saves the order with `POST /orders`, then updates the lesson spaces with `PUT /lessons/:id`.

## Files

- `index.html` – the page and the Vue template.
- `app.js` – the Vue instance and the fetch calls to the back end.

## How to run it

You can just open the GitHub Pages link above. The page talks to my back end on Render, so nothing needs to be installed.

To run it on your own computer, open `index.html` in a browser, or use the Live Server extension in VS Code. It still uses my back end on Render.

The first load can take a few seconds if the Render server has been asleep.
