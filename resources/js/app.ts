
import { loginUser, getUsersList } from './services/api';
import { renderUsersList, renderPagination } from './components/usersList';
import { initializeImageUpload } from './components/imageUpload';

class App {
    private currentPage = 0;
    private readonly limit = 10;

    constructor() {
        this.init();
    }

    private init() {
        document.addEventListener('DOMContentLoaded', () => {
            this.setupLoginForm();
            this.setupLogout();
            this.checkAuthStatus();
        });
    }

    private checkAuthStatus() {
        const jwt = this.getJwtToken();
        if (jwt) {
            this.showMainSection();
            this.loadUsers();
        }
    }

    private getJwtToken(): string | null {
        const value = document.cookie
            .split('; ')
            .find(row => row.startsWith('jwt='))
            ?.split('=')[1];
        return value ? decodeURIComponent(value) : null;
    }

    private setupLoginForm() {
        const form = document.getElementById('form-login') as HTMLFormElement;
        const errorsDiv = document.getElementById('login-errors') as HTMLDivElement;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = (form.querySelector('#email') as HTMLInputElement).value;
            const password = (form.querySelector('#password') as HTMLInputElement).value;

            const result = await loginUser(email, password);

            if ('error' in result) {
                errorsDiv.textContent = result.error;
                errorsDiv.classList.remove('d-none');
                return;
            }

            // Salvar JWT no cookie
            document.cookie = `jwt=${encodeURIComponent(result.token)}; Max-Age=${result.expires_in_seconds}`;
            
            this.showMainSection();
            this.loadUsers();
        });
    }

    private setupLogout() {
        const logoutBtn = document.getElementById('logout-btn') as HTMLButtonElement;
        logoutBtn.addEventListener('click', () => {
            document.cookie = 'jwt=; Max-Age=0';
            this.showLoginSection();
        });
    }

    private showLoginSection() {
        document.getElementById('login-section')?.classList.remove('d-none');
        document.getElementById('main-section')?.classList.add('d-none');
    }

    private showMainSection() {
        document.getElementById('login-section')?.classList.add('d-none');
        document.getElementById('main-section')?.classList.remove('d-none');
        initializeImageUpload();
    }

    private async loadUsers(page: number = 0) {
        this.currentPage = page;
        const offset = page * this.limit;
        
        const response = await getUsersList(offset, this.limit);
        
        if ('error' in response) {
            console.error('Erro ao carregar usuários:', response.error);
            return;
        }

        this.renderUsers(response);
        this.updateUsersCount(response.count);
    }

    private renderUsers(response: any) {
        const container = document.getElementById('users-list') as HTMLDivElement;
        const paginationContainer = document.getElementById('pagination') as HTMLUListElement;

        // Limpar conteúdo anterior
        container.innerHTML = '';
        paginationContainer.innerHTML = '';

        // Renderizar lista
        const usersList = renderUsersList(response);
        container.appendChild(usersList);

        // Renderizar paginação
        const pagination = renderPagination(response, this.currentPage, (page) => {
            this.loadUsers(page);
        });
        paginationContainer.appendChild(pagination);
    }

    private updateUsersCount(count: number) {
        const countElement = document.getElementById('users-count') as HTMLSpanElement;
        countElement.textContent = `${count} usuário${count !== 1 ? 's' : ''}`;
    }
}

// Inicializar aplicação
new App();
