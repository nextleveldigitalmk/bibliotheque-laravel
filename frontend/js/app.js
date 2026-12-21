const API_URL = 'http://127.0.0.1:8000/api/livres';

const tbody = document.getElementById('livres-body');
const messages = document.getElementById('messages');

function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value;
    return div.innerHTML;
}

function showMessage(text, type = 'success') {
    messages.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${text}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>`;
}

async function loadLivres() {
    try {
        const response = await fetch(API_URL, {
            headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) {
            showMessage('Impossible de charger le catalogue.', 'danger');
            return;
        }

        const result = await response.json();
        renderLivres(result.data);
    } catch (error) {
        showMessage("Le serveur est injoignable. Vérifiez que l'API Laravel est démarrée.", 'danger');
    }
}

function renderLivres(livres) {
    if (livres.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Aucun livre dans le catalogue.</td></tr>';
        return;
    }

    tbody.innerHTML = livres.map((livre) => `
        <tr>
            <td>${livre.id}</td>
            <td>${escapeHtml(livre.titre)}</td>
            <td>${escapeHtml(livre.auteur)}</td>
            <td>${Number(livre.prix).toFixed(2)} DH</td>
            <td>${livre.quantite}</td>
        </tr>`).join('');
}

loadLivres();
