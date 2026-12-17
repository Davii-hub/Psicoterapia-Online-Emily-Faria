// Marca que o JS está ativo (habilita as animações de entrada no CSS)
document.documentElement.classList.add('js');

// ==========================================================
// CONFIGURAÇÕES
// ==========================================================
const WHATSAPP_NUMBER = '5519994904496';

// ==========================================================
// MENU MOBILE
// ==========================================================
const mobileMenuToggle = document.getElementById('mobile-menu');
const mobileDropdown = document.querySelector('.mobile-dropdown');
const mobileLinks = document.querySelectorAll('.mobile-link');

function setMenu(open) {
    if (!mobileMenuToggle || !mobileDropdown) return;

    mobileDropdown.classList.toggle('active', open);
    mobileMenuToggle.setAttribute('aria-expanded', String(open));
    mobileMenuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');

    const icon = mobileMenuToggle.querySelector('i');
    if (icon) {
        icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    }
}

if (mobileMenuToggle && mobileDropdown) {
    mobileMenuToggle.addEventListener('click', () => {
        setMenu(!mobileDropdown.classList.contains('active'));
    });
}

// Fecha o menu ao clicar em qualquer link
mobileLinks.forEach(link => {
    link.addEventListener('click', () => setMenu(false));
});

// Fecha o menu ao aumentar a tela ou apertar ESC
window.addEventListener('resize', () => {
    if (window.innerWidth > 860) setMenu(false);
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
});

// ==========================================================
// HEADER: sombra ao rolar
// ==========================================================
const header = document.querySelector('header');

function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 20);
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ==========================================================
// ANIMAÇÕES DE ENTRADA AO ROLAR
// ==========================================================
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(item => observer.observe(item));
} else {
    revealItems.forEach(item => item.classList.add('visible'));
}

// ==========================================================
// FORMULÁRIO DE CONTATO → WHATSAPP
// ==========================================================
const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');
const telefoneInput = document.getElementById('telefone');

// Máscara simples de telefone: (19) 99999-9999
if (telefoneInput) {
    telefoneInput.addEventListener('input', () => {
        let digits = telefoneInput.value.replace(/\D/g, '').slice(0, 11);

        if (digits.length > 10) {
            digits = digits.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
        } else if (digits.length > 6) {
            digits = digits.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
        } else if (digits.length > 2) {
            digits = digits.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
        } else if (digits.length > 0) {
            digits = digits.replace(/^(\d{0,2})/, '($1');
        }

        telefoneInput.value = digits;
    });
}

function showFeedback(message, type) {
    if (!formFeedback) return;
    formFeedback.textContent = message;
    formFeedback.classList.toggle('success', type === 'success');
}

if (contactForm) {
    const fields = contactForm.querySelectorAll('input, textarea');

    // Remove o destaque de erro ao digitar
    fields.forEach(field => {
        field.addEventListener('input', () => field.classList.remove('invalid'));
    });

    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const nome = contactForm.nome.value.trim();
        const telefone = contactForm.telefone.value.trim();
        const email = contactForm.email.value.trim();
        const mensagem = contactForm.mensagem.value.trim();

        // Validação
        let firstInvalid = null;

        fields.forEach(field => {
            const empty = !field.value.trim();
            const badEmail = field.type === 'email' && !field.checkValidity();
            const badPhone = field.type === 'tel' && field.value.replace(/\D/g, '').length < 10;

            if (empty || badEmail || badPhone) {
                field.classList.add('invalid');
                if (!firstInvalid) firstInvalid = field;
            }
        });

        if (firstInvalid) {
            showFeedback('Por favor, preencha todos os campos corretamente.', 'error');
            firstInvalid.focus();
            return;
        }

        // Monta a mensagem para o WhatsApp
        const texto =
            'Olá, Emily! Vim pelo site e gostaria de conversar.\n\n' +
            '*Nome:* ' + nome + '\n' +
            '*Telefone/WhatsApp:* ' + telefone + '\n' +
            '*E-mail:* ' + email + '\n\n' +
            '*Mensagem:*\n' + mensagem;

        const url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(texto);

        showFeedback('Abrindo o WhatsApp...', 'success');

        // Abre o WhatsApp (se o navegador bloquear a nova aba, abre na mesma)
        const novaAba = window.open(url, '_blank', 'noopener');
        if (!novaAba) {
            window.location.href = url;
        }

        contactForm.reset();

        setTimeout(() => showFeedback('', 'success'), 5000);
    });
}