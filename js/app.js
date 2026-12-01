const API_URL = 'api/comments.php';

document.addEventListener('DOMContentLoaded', () => {
    loadComments();
    setupForm();
    setupReplyHandlers();
});

function setupForm() {
    const form = document.getElementById('commentForm');
    const contentInput = document.getElementById('content');

    contentInput.addEventListener('input', () => updateCharCount(contentInput));

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const author = document.getElementById('author').value.trim();
        const content = contentInput.value.trim();

        if (!author || !content) {
            showMessage('Por favor completá todos los campos', 'error');
            return;
        }

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ author, content })
            });

            const data = await response.json();

            if (data.success) {
                document.getElementById('commentForm').reset();
                updateCharCount(contentInput);
                showMessage('Comentario publicado correctamente', 'success');
                loadComments();
            } else {
                showMessage(data.error || 'Error al publicar', 'error');
            }
        } catch (error) {
            showMessage('Error de conexión', 'error');
        }
    });
}

// Delegación de eventos: el contenedor se reemplaza en cada carga de comentarios.
function setupReplyHandlers() {
    const container = document.getElementById('commentsContainer');

    container.addEventListener('click', (e) => {
        const replyButton = e.target.closest('[data-reply-to]');
        if (replyButton) {
            openReplyForm(replyButton.dataset.replyTo);
            return;
        }

        if (e.target.closest('[data-cancel-reply]')) {
            closeReplyForms();
        }
    });

    container.addEventListener('submit', async (e) => {
        const form = e.target.closest('.reply-form');
        if (!form) return;

        e.preventDefault();
        await submitReply(form);
    });

    container.addEventListener('input', (e) => {
        if (e.target.matches('.reply-content')) {
            updateCharCount(e.target);
        }
    });
}

function openReplyForm(parentId) {
    closeReplyForms();

    const replyContainer = document.querySelector(`[data-reply-container="${parentId}"]`);
    if (!replyContainer) return;

    replyContainer.innerHTML = `
        <form class="reply-form" data-parent-id="${parentId}">
            <div class="form-group">
                <label for="replyAuthor-${parentId}">Nombre:</label>
                <input type="text" id="replyAuthor-${parentId}" name="author" required maxlength="100" placeholder="Tu nombre">
            </div>
            <div class="form-group">
                <label for="replyContent-${parentId}">Respuesta:</label>
                <textarea id="replyContent-${parentId}" name="content" class="reply-content" required maxlength="500" rows="3" placeholder="Escribí tu respuesta..."></textarea>
                <span class="char-count">0/500</span>
            </div>
            <div class="reply-actions">
                <button type="submit" class="btn-primary">Publicar respuesta</button>
                <button type="button" class="btn-secondary" data-cancel-reply>Cancelar</button>
            </div>
        </form>
    `;

    replyContainer.querySelector('input').focus();
}

function closeReplyForms() {
    document.querySelectorAll('[data-reply-container]').forEach((container) => {
        container.innerHTML = '';
    });
}

async function submitReply(form) {
    const parentId = Number(form.dataset.parentId);
    const author = form.querySelector('[name="author"]').value.trim();
    const content = form.querySelector('[name="content"]').value.trim();

    if (!author || !content) {
        showMessage('Por favor completá todos los campos', 'error');
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ author, content, parent_id: parentId })
        });

        const data = await response.json();

        if (data.success) {
            showMessage('Respuesta publicada correctamente', 'success');
            loadComments();
        } else {
            showMessage(data.error || 'Error al publicar la respuesta', 'error');
        }
    } catch (error) {
        showMessage('Error de conexión', 'error');
    }
}

async function loadComments() {
    const container = document.getElementById('commentsContainer');

    try {
        const response = await fetch(API_URL);
        const data = await response.json();

        if (data.success && data.comments.length > 0) {
            const principals = data.comments.filter(comment => comment.parent_id === null);
            const repliesByParent = {};

            data.comments
                .filter(comment => comment.parent_id !== null)
                .forEach(reply => {
                    const key = String(reply.parent_id);
                    if (!repliesByParent[key]) repliesByParent[key] = [];
                    repliesByParent[key].push(reply);
                });

            document.getElementById('commentCount').textContent = `(${data.comments.length})`;
            container.innerHTML = principals
                .map(comment => renderComment(comment, repliesByParent[String(comment.id)] || []))
                .join('');
        } else {
            document.getElementById('commentCount').textContent = '(0)';
            container.innerHTML = '<p class="empty-state">No hay comentarios todavía. ¡Sé el primero en comentar!</p>';
        }
    } catch (error) {
        container.innerHTML = '<p class="error-message">Error al cargar comentarios</p>';
    }
}

// RN-001: cada respuesta se muestra debajo de su comentario principal, de la más reciente a la más antigua.
function renderComment(comment, replies) {
    const repliesHtml = replies.map(reply => `
        <div class="comment-card comment-reply" data-id="${reply.id}">
            <div class="comment-header">
                <span class="comment-author">${escapeHtml(reply.author)}</span>
                <span class="comment-date">${formatDate(reply.created_at)}</span>
            </div>
            <div class="comment-content">${escapeHtml(reply.content)}</div>
        </div>
    `).join('');

    return `
        <div class="comment-card" data-id="${comment.id}">
            <div class="comment-header">
                <span class="comment-author">${escapeHtml(comment.author)}</span>
                <span class="comment-date">${formatDate(comment.created_at)}</span>
            </div>
            <div class="comment-content">${escapeHtml(comment.content)}</div>
            <button type="button" class="btn-reply" data-reply-to="${comment.id}">Responder</button>
            <div class="reply-form-container" data-reply-container="${comment.id}"></div>
            ${replies.length > 0 ? `<div class="replies">${repliesHtml}</div>` : ''}
        </div>
    `;
}

function updateCharCount(input) {
    const field = input.closest('.form-group');
    if (!field) return;

    const counter = field.querySelector('.char-count');
    if (!counter) return;

    counter.textContent = `${input.value.length}/500`;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showMessage(text, type) {
    const existing = document.querySelector('.error-message, .success-message');
    if (existing) existing.remove();
    
    const msg = document.createElement('div');
    msg.className = type === 'error' ? 'error-message' : 'success-message';
    msg.textContent = text;
    
    const form = document.querySelector('.comment-form');
    form.insertBefore(msg, form.firstChild);
    
    setTimeout(() => msg.remove(), 3000);
}
