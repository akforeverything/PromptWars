# Travel Planning and Experience Engine

A vanilla HTML, CSS, and JavaScript web application that acts as an AI-powered travel planner. It generates custom 3-day itineraries using the Gemini API based on user preferences like budget, travel style, and special constraints.

## Features
- Dynamic itinerary generation via Gemini API.
- 3-day schedule breakdown (Morning, Afternoon, Evening).
- Integrated Google Maps view of the destination.
- Modern, accessible, and responsive UI design.

## Setup Instructions
1. Get a Gemini API key from Google AI Studio.
2. Edit `config.js` and replace `"YOUR_KEY_HERE"` with your actual API key.
3. Open `index.html` in your web browser. No local server or build tools required.

## Technologies Used
- HTML5
- CSS3
- Vanilla JavaScript (ES6)
- Google Gemini API
- Google Maps Embed API

# Travel Planning & Experience Engine

## Chosen Vertical
Travel Planning & Experience Engine — Plan Trips Dynamically 
with preferences, constraints, and real-time updates.

## Approach & Logic
An AI-powered travel assistant that takes user preferences 
(destination, budget, travel style, dietary/accessibility constraints) 
and generates a personalised day-by-day itinerary using the Gemini API. 
The solution dynamically adapts the plan based on user inputs and 
allows iterative refinement through follow-up prompts.

## How the Solution Works
1. User enters travel preferences via a clean, accessible form
2. App calls Gemini API with a structured prompt encoding all preferences
3. Gemini returns a 3-day itinerary (morning / afternoon / evening)
4. Itinerary is displayed in structured day cards
5. Google Maps embed provides visual destination context
6. User can refine preferences and regenerate instantly

## Google Services Used
- Gemini API — AI itinerary generation engine
- Google Maps Embed API — destination visualisation
- Google Fonts — accessible typography

## Assumptions
- Internet connectivity available during use
- User has a general destination in mind (city or region level)
- Itinerary is AI-generated and should be validated before booking