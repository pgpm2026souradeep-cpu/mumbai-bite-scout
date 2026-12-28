const form = document.querySelector('#app-form');
const answer = document.querySelector('#answer');
const status = document.querySelector('#status');
const apiStatus = document.querySelector('#api-status');
const promptChips = document.querySelectorAll('.prompt-chip');
const openedAsFile = window.location.protocol === 'file:';

const presets = {
  'budget-bites': {
    budget: 'Under Rs. 400',
    cuisine: 'chaat, rolls, and quick comfort food',
    area: 'Churchgate or Marine Lines',
    minimumRating: '3.8+',
    vibe: 'fast lunch between classes',
    partySize: '2 people',
    question: 'We need somewhere inexpensive, filling, and close to the station for a short catch-up.'
  },
  'group-dinner': {
    budget: 'Rs. 700 - 1200',
    cuisine: 'North Indian, Asian, and shared plates',
    area: 'Bandra West',
    minimumRating: '4.0+',
    vibe: 'lively dinner for friends with good seating',
    partySize: '3-4 people',
    question: 'Suggest places where a friend group can talk comfortably, split dishes, and still keep the bill sensible.'
  },
  'study-cafe': {
    budget: 'Rs. 400 - 700',
    cuisine: 'cafe food, coffee, desserts',
    area: 'Powai',
    minimumRating: '4.2+',
    vibe: 'quiet enough to work for a while',
    partySize: 'Solo',
    question: 'I want a cafe with decent coffee, reliable seating, and an atmosphere that works for studying.'
  }
};

if (openedAsFile) {
  status.textContent = 'Open http://localhost:3000';
  answer.textContent = 'This app needs the local server. Run `npm start` in the project folder, then open http://localhost:3000 instead of double-clicking the HTML file.';
  apiStatus.textContent = 'Server required';
}

for (const chip of promptChips) {
  chip.addEventListener('click', () => {
    const preset = presets[chip.dataset.preset];
    if (!preset) return;

    for (const [key, value] of Object.entries(preset)) {
      form.elements[key].value = value;
    }

    status.textContent = 'Preset loaded';
    answer.textContent = 'Preset applied. Generate your shortlist when you are ready.';
  });
}

async function checkHealth() {
  if (openedAsFile) return;

  try {
    const response = await fetch('/api/health');
    const result = await response.json();

    if (!response.ok) throw new Error('Health check failed');

    apiStatus.textContent = result.hasGeminiKey ? 'Gemini ready' : 'Add API key';
  } catch (_error) {
    apiStatus.textContent = 'Server offline';
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (openedAsFile) {
    status.textContent = 'Open http://localhost:3000';
    answer.textContent = 'This app cannot call the model from a raw file page. Run `npm start`, then open http://localhost:3000.';
    return;
  }

  status.textContent = 'Scouting spots...';
  answer.textContent = '';

  const data = Object.fromEntries(new FormData(form).entries());
  data.useKnowledgeBase = form.elements.useKnowledgeBase.checked;

  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Request failed');

    status.textContent = `${result.model}${result.usedKnowledgeBase ? ' + guide' : ''}`;
    answer.textContent = result.answer;
  } catch (error) {
    status.textContent = 'Error';
    answer.textContent = error.message;
  }
});

checkHealth();
