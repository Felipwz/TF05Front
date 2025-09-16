import { UserModel, ApiListResponse } from '../app.types';

export function renderUsersList(response: ApiListResponse<UserModel>): HTMLElement {
    const container = document.createElement('div');
    
    if (response.rows.length === 0) {
        container.innerHTML = '<p class="text-muted text-center">Nenhum usuário encontrado.</p>';
        return container;
    }

    const list = document.createElement('div');
    list.className = 'list-group';

    response.rows.forEach(user => {
        const item = document.createElement('div');
        item.className = 'list-group-item d-flex align-items-center';
        
        const avatar = user.photo 
            ? `<img src="/storage/images/${user.photo}" class="user-avatar me-3" alt="Foto de ${user.name}">`
            : `<div class="user-avatar me-3 bg-secondary d-flex align-items-center justify-content-center text-white rounded-circle">
                 ${user.name.charAt(0).toUpperCase()}
               </div>`;

        item.innerHTML = `
            ${avatar}
            <div class="flex-grow-1">
                <h6 class="mb-1">${user.name}</h6>
                <small class="text-muted">${user.email}</small>
            </div>
            <small class="text-muted">ID: ${user.id}</small>
        `;

        list.appendChild(item);
    });

    container.appendChild(list);
    return container;
}

export function renderPagination(response: ApiListResponse<UserModel>, currentPage: number, onPageClick: (page: number) => void): HTMLElement {
    const ul = document.createElement('ul');
    ul.className = 'pagination justify-content-center';

    const totalPages = Math.ceil(response.count / response.limit);
    
    if (totalPages <= 1) return ul;

    // Botão anterior
    const prevItem = document.createElement('li');
    prevItem.className = `page-item ${currentPage === 0 ? 'disabled' : ''}`;
    const prevLink = document.createElement('a');
    prevLink.className = 'page-link';
    prevLink.href = '#';
    prevLink.textContent = 'Anterior';
    prevLink.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentPage > 0) onPageClick(currentPage - 1);
    });
    prevItem.appendChild(prevLink);
    ul.appendChild(prevItem);

    // Páginas numeradas
    for (let i = 0; i < totalPages; i++) {
        const pageItem = document.createElement('li');
        pageItem.className = `page-item ${i === currentPage ? 'active' : ''}`;
        
        const pageLink = document.createElement('a');
        pageLink.className = 'page-link';
        pageLink.href = '#';
        pageLink.textContent = (i + 1).toString();
        pageLink.addEventListener('click', (e) => {
            e.preventDefault();
            onPageClick(i);
        });
        
        pageItem.appendChild(pageLink);
        ul.appendChild(pageItem);
    }

    // Botão próximo
    const nextItem = document.createElement('li');
    nextItem.className = `page-item ${currentPage >= totalPages - 1 ? 'disabled' : ''}`;
    const nextLink = document.createElement('a');
    nextLink.className = 'page-link';
    nextLink.href = '#';
    nextLink.textContent = 'Próximo';
    nextLink.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentPage < totalPages - 1) onPageClick(currentPage + 1);
    });
    nextItem.appendChild(nextLink);
    ul.appendChild(nextItem);

    return ul;
}