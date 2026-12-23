# Khabo: Food Delivery Web App

A food delivery demo where users can explore restaurants, customize dishes and track orders.

## Features
- Restaurant list with search and cuisine filters
- Categorized menu navigator with dish search and a vegetarian filter
- Popup for size, add-ons and quantity
- Cart drawer using React Context, limited to one restaurant per order
- Demo sign up, log in and log out (login is required to order)
- Checkout with name, email, phone and delivery address
- Cash on delivery or card payment (demo)
- Delivery fee: ৳80 inside Dhaka, ৳150 outside Dhaka
- Order tracking: Order placed, Preparing, On the way, Delivered
- Order cancellation during the first stage
- Responsive layout for mobile and desktop

## Technologies
- HTML, CSS, JavaScript
- React 18 (loaded from a CDN)
- htm (JSX-like syntax with no build step)
- localStorage for saving data in the browser

## How to run
Keep `index.html`, `style.css` and `script.js` in one folder and open `index.html` in a browser. An internet connection is needed to load React. No installation is required.

## Testing
- Use a dummy password when creating an account.
- Test card: `4242 4242 4242 4242`. Never enter a real card number.
- Each tracking stage lasts 20 seconds.

## Photos (optional)
Add an `images` folder. Name each photo after the restaurant or dish in lowercase with hyphens, for example `burger-adda.jpg` or `chicken-biryani.jpg`. Items without a photo show an emoji.

## Project structure
```
├── index.html    Page and CDN links
├── style.css     Design and responsive layout
├── script.js     Data, components and app logic
└── images/       Optional photos
```

## Limitations
This is a demo with no backend. Accounts and orders are saved only in the current browser. Login is not secure, and payment and tracking are simulated.
