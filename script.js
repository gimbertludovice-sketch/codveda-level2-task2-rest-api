const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const statusBox = document.getElementById('status');
const resultsGrid = document.getElementById('results');

let debounceTimer = null;

function showStatus(message, isError = false) {
  statusBox.textContent = message;
  statusBox.classList.toggle('error', isError);
  statusBox.hidden = false;
}

function clearStatus() {
  statusBox.hidden = true;
  statusBox.classList.remove('error');
}

function renderUsers(users) {
  if (!users.length) {
    resultsGrid.innerHTML = '';
    showStatus('No GitHub users found for that search.');
    return;
  }

  clearStatus();
  resultsGrid.innerHTML = users
    .map(
      (user) => `
      <article class="card">
        <img class="avatar" src="${user.avatar_url}" alt="${user.login}'s avatar" loading="lazy" />
        <h2>${user.login}</h2>
        <p>${user.type}</p>
        <a class="btn-link" href="${user.html_url}" target="_blank" rel="noopener noreferrer">
          View Profile
        </a>
      </article>
    `
    )
    .join('');
}

async function fetchUsers(query, sort = '') {
  const trimmed = query.trim();
  if (!trimmed) {
    resultsGrid.innerHTML = '';
    showStatus('Start typing a GitHub username to search...');
    return;
  }

  showStatus('Loading profiles from GitHub API...');
  resultsGrid.innerHTML = '';

  try {
    const params = new URLSearchParams({ q: trimmed, per_page: '12' });
    if (sort) params.append('sort', sort);

    const response = await fetch(`https://api.github.com/search/users?${params.toString()}`);

    if (response.status === 403) {
      throw new Error('GitHub API rate limit reached. Please wait a minute and try again.');
    }
    if (!response.ok) {
      throw new Error(`Request failed (${response.status}). Please try again.`);
    }

    const data = await response.json();
    renderUsers(data.items || []);
  } catch (err) {
    resultsGrid.innerHTML = '';
    showStatus(err.message || 'Something went wrong while fetching data.', true);
  }
}

function handleDebouncedSearch() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    fetchUsers(searchInput.value, sortSelect.value);
  }, 500);
}

searchInput.addEventListener('input', handleDebouncedSearch);
sortSelect.addEventListener('change', () => fetchUsers(searchInput.value, sortSelect.value));

// Initial sample query so the page isn't empty on load
searchInput.value = 'codveda';
fetchUsers('codveda');