// script.js

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('travel-form');
    const formSection = document.getElementById('planner-form-section');
    const resultsSection = document.getElementById('results-section');
    const generateBtn = document.getElementById('generate-btn');
    const spinner = document.getElementById('loading-spinner');
    const regenerateBtn = document.getElementById('regenerate-btn');
    const mapIframe = document.getElementById('google-map');
    const displayDestination = document.getElementById('display-destination');
    const itineraryCards = document.getElementById('itinerary-cards');

    // Handle Form Submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // 1. Verify API Key is set
        if (typeof GEMINI_API_KEY === 'undefined' || GEMINI_API_KEY === "YOUR_KEY_HERE" || GEMINI_API_KEY.trim() === "") {
            showError("Please set your Gemini API key in config.js");
            return;
        }

        // 2. Gather form data
        const formData = new FormData(form);
        const destination = formData.get('destination');
        const startDate = formData.get('startDate');
        const budget = formData.get('budget');
        const travelStyle = formData.get('travelStyle');
        
        // Compile constraints
        const constraintsList = formData.getAll('constraints');
        const otherConstraints = formData.get('otherConstraints');
        if (otherConstraints && otherConstraints.trim() !== '') {
            constraintsList.push(otherConstraints.trim());
        }
        const constraintsText = constraintsList.length > 0 ? constraintsList.join(', ') : 'None';

        // 3. Update UI to loading state
        setLoading(true);

        try {
            // 4. Call Gemini API
            const itineraryData = await fetchItineraryFromGemini(destination, startDate, budget, travelStyle, constraintsText);
            
            // 5. Render the results
            renderResults(destination, itineraryData);

        } catch (error) {
            console.error("Error generating itinerary:", error);
            showError("Failed to generate itinerary. Please try again or check your API key.");
        } finally {
            // Re-enable button
            setLoading(false);
        }
    });

    // Handle Regenerate/Edit button to return to form
    regenerateBtn.addEventListener('click', () => {
        resultsSection.classList.add('hidden');
        formSection.classList.remove('hidden');
        clearError();
    });

    // Utility: Toggle UI loading state
    function setLoading(isLoading) {
        if (isLoading) {
            generateBtn.disabled = true;
            // Update text node specifically, leaving spinner span intact
            generateBtn.childNodes[0].nodeValue = "Generating... ";
            spinner.classList.remove('hidden');
            clearError();
        } else {
            generateBtn.disabled = false;
            generateBtn.childNodes[0].nodeValue = "Generate Itinerary ";
            spinner.classList.add('hidden');
        }
    }

    // Call Gemini API via REST
    async function fetchItineraryFromGemini(destination, startDate, budget, travelStyle, constraints) {
        // We use gemini-2.5-flash as the fast, default model
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
        
        // System Prompt: We ask for strict JSON back to easily render it in HTML
        const prompt = `
You are an expert travel planner. Create a detailed 3-day itinerary for ${destination}.
Start Date: ${startDate}
Budget: ${budget}
Travel Style: ${travelStyle}
Special Constraints: ${constraints}

Provide the response as a strict JSON object exactly matching the following structure. Do NOT include markdown blocks like \`\`\`json, just return the raw JSON object.
{
  "days": [
    {
      "day": "Day 1",
      "morning": "Description of morning activities...",
      "afternoon": "Description of afternoon activities...",
      "evening": "Description of evening activities..."
    },
    {
      "day": "Day 2",
      "morning": "...",
      "afternoon": "...",
      "evening": "..."
    },
    {
      "day": "Day 3",
      "morning": "...",
      "afternoon": "...",
      "evening": "..."
    }
  ]
}
        `;

        const requestBody = {
            contents: [{
                parts: [{ text: prompt }]
            }],
            generationConfig: {
                temperature: 0.7,
                responseMimeType: "application/json" // Hinting the model to return JSON
            }
        };

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API Request failed: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        const rawText = data.candidates[0].content.parts[0].text;
        
        // Safely parse JSON (in case model ignores responseMimeType and adds markdown)
        try {
            return JSON.parse(rawText);
        } catch (e) {
            const cleanedText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleanedText);
        }
    }

    // Render the UI with AI results
    function renderResults(destination, data) {
        // Toggle view
        formSection.classList.add('hidden');
        resultsSection.classList.remove('hidden');
        
        // Update destination title
        displayDestination.textContent = destination;

        // Set Google Maps iframe
        // Using a basic query parameter approach which works well without an API key
        const encodedDest = encodeURIComponent(destination);
        mapIframe.src = `https://maps.google.com/maps?q=${encodedDest}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

        // Clear old cards
        itineraryCards.innerHTML = '';
        
        // Inject new day cards
        if (data && data.days && Array.isArray(data.days)) {
            data.days.forEach(dayPlan => {
                const card = document.createElement('div');
                card.className = 'day-card';
                
                card.innerHTML = \`
                    <h3>\${dayPlan.day || 'Day'}</h3>
                    
                    <div class="time-block">
                        <h4>Morning</h4>
                        <p>\${escapeHTML(dayPlan.morning || 'Free time')}</p>
                    </div>
                    
                    <div class="time-block">
                        <h4>Afternoon</h4>
                        <p>\${escapeHTML(dayPlan.afternoon || 'Free time')}</p>
                    </div>
                    
                    <div class="time-block">
                        <h4>Evening</h4>
                        <p>\${escapeHTML(dayPlan.evening || 'Free time')}</p>
                    </div>
                \`;
                
                itineraryCards.appendChild(card);
            });
        } else {
            showError("Received invalid itinerary format from AI.");
            resultsSection.classList.add('hidden');
            formSection.classList.remove('hidden');
        }
    }

    // Utility: Show an error message above the button
    function showError(message) {
        clearError();
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        generateBtn.parentNode.insertBefore(errorDiv, generateBtn);
    }

    // Utility: Remove existing error message
    function clearError() {
        const existingError = formSection.querySelector('.error-message');
        if (existingError) existingError.remove();
    }

    // Utility: Basic HTML escaping to prevent XSS from AI output
    function escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
});
