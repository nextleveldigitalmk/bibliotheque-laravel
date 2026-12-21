const API_URL = 'http://127.0.0.1:8000/api/livres';
const FIELDS = ['titre', 'auteur', 'prix', 'quantite'];

const tbody = document.getElementById('livres-body');
const messages = document.getElementById('messages');
const formMessages = document.getElementById('form-messages');
const form = document.getElementById('livre-form');
const idInput = document.getElementById('livre-id');
const modalTitle = document.getElementById('livreModalLabel');
const modal = new bootstrap.Modal(document.getElementById('livreModal'));

let catalogue = [];

function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value;
    return div.innerHTML;
}

function alertHtml(text, type) {
    return `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${text}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>`;
}

function showMessage(text, type = 'success') {
    messages.innerHTML = alertHtml(text, type);
}

function clearErrors() {
    formMessages.innerHTML = '';
    FIELDS.forEach((field) => {
        document.getElementById(field).classList.remove('is-invalid');
        document.getElementById(`error-${field}`).textContent = '';
    });
}

function showFieldErrors(errors) {
    Object.keys(errors).forEach((field) => {
        const input = document.getElementById(field);
        const feedback = document.getElementById(`error-${field}`);
        if (input && feedback) {
            input.classList.add('is-invalid');
            feedback.textContent = errors[field][0];
        }
    });
}

async function apiFetch(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        }
    });

    let data = null;
    if (response.status !== 204) {
        data = await response.json().catch(() => null);
    }

    return { ok: response.ok, status: response.status, data };
}

async function loadLivres() {
    try {
        const { ok, data } = await apiFetch(API_URL);

        if (!ok) {
            showMessage('Impossible de charger le catalogue.', 'danger');
            return;
        }

        catalogue = data.data;
        renderLivres();
    } catch (error) {
        showMessage("Le serveur est injoignable. Vérifiez que l'API Laravel est démarrée.", 'danger');
    }
}

function renderLivres() {
    if (catalogue.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Aucun livre dans le catalogue.</td></tr>';
        return;
    }

    tbody.innerHTML = catalogue.map((livre) => `
        <tr>
            <td>${livre.id}</td>
            <td>${escapeHtml(livre.titre)}</td>
            <td>${escapeHtml(livre.auteur)}</td>
            <td>${Number(livre.prix).toFixed(2)} DH</td>
            <td>${livre.quantite}</td>
            <td class="text-end">
                <button type="button" class="btn btn-sm btn-outline-primary me-2" data-action="edit" data-id="${livre.id}">Modifier</button>
                <button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${livre.id}">Supprimer</button>
            </td>
        </tr>`).join('');
}

function openCreateForm() {
    form.reset();
    idInput.value = '';
    clearErrors();
    modalTitle.textContent = 'Ajouter un livre';
    modal.show();
}

function openEditForm(id) {
    const livre = catalogue.find((item) => item.id === id);
    if (!livre) {
        return;
    }

    clearErrors();
    idInput.value = livre.id;
    FIELDS.forEach((field) => {
        document.getElementById(field).value = livre[field];
    });
    modalTitle.textContent = 'Modifier le livre';
    modal.show();
}

async function deleteLivre(id) {
    const livre = catalogue.find((item) => item.id === id);
    const titre = livre ? livre.titre : `n°${id}`;

    if (!confirm(`Voulez-vous vraiment supprimer le livre « ${titre} » ?`)) {
        return;
    }

    try {
        const { ok, status } = await apiFetch(`${API_URL}/${id}`, { method: 'DELETE' });

        if (ok) {
            showMessage('Livre supprimé avec succès.');
        } else if (status === 404) {
            showMessage("Ce livre n'existe plus dans le catalogue.", 'warning');
        } else {
            showMessage(`Erreur inattendue (code ${status}).`, 'danger');
        }

        await loadLivres();
    } catch (error) {
        showMessage("Le serveur est injoignable. Vérifiez que l'API Laravel est démarrée.", 'danger');
    }
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors();

    const id = idInput.value;
    const payload = {
        titre: form.titre.value.trim(),
        auteur: form.auteur.value.trim(),
        prix: form.prix.value,
        quantite: form.quantite.value
    };

    const url = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? 'PUT' : 'POST';

    try {
        const { ok, status, data } = await apiFetch(url, {
            method,
            body: JSON.stringify(payload)
        });

        if (ok) {
            modal.hide();
            showMessage(id ? 'Livre modifié avec succès.' : 'Livre ajouté avec succès.');
            await loadLivres();
            return;
        }

        if (status === 422 && data && data.errors) {
            showFieldErrors(data.errors);
            formMessages.innerHTML = alertHtml('Saisie invalide : corrigez les champs signalés.', 'danger');
            return;
        }

        if (status === 404) {
            modal.hide();
            showMessage("Ce livre n'existe plus dans le catalogue.", 'warning');
            await loadLivres();
            return;
        }

        formMessages.innerHTML = alertHtml(`Erreur inattendue (code ${status}).`, 'danger');
    } catch (error) {
        formMessages.innerHTML = alertHtml("Le serveur est injoignable. Vérifiez que l'API Laravel est démarrée.", 'danger');
    }
});

document.getElementById('btn-ajouter').addEventListener('click', openCreateForm);

tbody.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) {
        return;
    }

    const id = Number(button.dataset.id);

    if (button.dataset.action === 'edit') {
        openEditForm(id);
    } else if (button.dataset.action === 'delete') {
        deleteLivre(id);
    }
});

loadLivres();
