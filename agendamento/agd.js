document.addEventListener('DOMContentLoaded', () => {
    // --- Seletores do DOM ---
    const calendarDays = document.getElementById('calendar-days');
    const currentMonthYear = document.getElementById('currentMonthYear');
    const prevMonthButton = document.getElementById('prevMonth');
    const nextMonthButton = document.getElementById('nextMonth');
    const formContainer = document.getElementById('form-container');
    const scheduleForm = document.getElementById('scheduleForm');
    const selectedDateText = document.getElementById('selectedDateText');
    const modal = document.getElementById('confirmation-modal');
    const closeModal = document.querySelector('.close-button');
    const timeDropdown = document.getElementById('time');
    const cpfInput = document.getElementById('cpf');
    const phoneInput = document.getElementById('phone');
    const emailInput = document.getElementById('email');

    let currentDate = new Date();
    let selectedDay = null;

    // --- Horários de agendamento disponíveis ---
    const allAvailableTimes = ['08:00', '09:30', '11:00', '14:30', '16:00', '18:00'];

    // --- Funções de Validação ---
    const validateCPF = (cpf) => {
        cpf = cpf.replace(/[^\d]+/g, '');
        if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
        let sum;
        let rest;
        sum = 0;
        for (let i = 1; i <= 9; i++) sum = sum + parseInt(cpf.substring(i - 1, i)) * (11 - i);
        rest = (sum * 10) % 11;
        if ((rest === 10) || (rest === 11)) rest = 0;
        if (rest !== parseInt(cpf.substring(9, 10))) return false;
        sum = 0;
        for (let i = 1; i <= 10; i++) sum = sum + parseInt(cpf.substring(i - 1, i)) * (12 - i);
        rest = (sum * 10) % 11;
        if ((rest === 10) || (rest === 11)) rest = 0;
        if (rest !== parseInt(cpf.substring(10, 11))) return false;
        return true;
    };

    const validatePhone = (phone) => {
        const regex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
        return regex.test(phone);
    };

    const validateEmail = (email) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    };

    // --- Funções de Agendamento (usando localStorage) ---
    const getScheduledDates = () => {
        const data = localStorage.getItem('scheduledDates');
        return data ? JSON.parse(data) : {};
    };

    const saveScheduledDates = (data) => {
        localStorage.setItem('scheduledDates', JSON.stringify(data));
    };

    const renderCalendar = () => {
        const scheduledDates = getScheduledDates();
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        currentMonthYear.textContent = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(currentDate);
        calendarDays.innerHTML = '';

        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const lastDayOfMonth = new Date(year, month + 1, 0).getDate();

        for (let i = 0; i < firstDayOfMonth; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.classList.add('day', 'disabled');
            calendarDays.appendChild(emptyDay);
        }

        for (let day = 1; day <= lastDayOfMonth; day++) {
            const dayElement = document.createElement('div');
            dayElement.classList.add('day');
            dayElement.textContent = day;

            const fullDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dot = document.createElement('div');
            dot.classList.add('dot');
            dayElement.appendChild(dot);

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const currentDay = new Date(year, month, day);

            if (currentDay < today) {
                dayElement.classList.add('disabled');
            } else {
                const dayAppointments = scheduledDates[fullDate] || [];
                const availableAppointments = allAvailableTimes.filter(time => !dayAppointments.includes(time));

                if (availableAppointments.length === 0) {
                    dot.classList.add('red-dot');
                    dayElement.classList.add('disabled');
                } else {
                    dot.classList.add('green-dot');
                    dayElement.classList.remove('disabled');
                    dayElement.addEventListener('click', () => {
                        selectedDay = fullDate;
                        document.querySelectorAll('.day').forEach(d => d.classList.remove('selected'));
                        dayElement.classList.add('selected');
                        showForm(selectedDay, availableAppointments);
                    });
                }
            }

            if (currentDay.getTime() === today.getTime()) {
                dayElement.classList.add('today');
            }

            calendarDays.appendChild(dayElement);
        }
    };

    const showForm = (date, availableTimes) => {
        const [year, month, day] = date.split('-');
        const formattedDate = new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        }).format(new Date(year, month - 1, day));

        selectedDateText.textContent = `Data selecionada: ${formattedDate}`;

        timeDropdown.innerHTML = '';
        availableTimes.forEach(time => {
            const option = document.createElement('option');
            option.value = time;
            option.textContent = time;
            timeDropdown.appendChild(option);
        });

        formContainer.style.display = 'block';
        formContainer.scrollIntoView({ behavior: 'smooth' });
    };

    const scheduleAppointment = (event) => {
        event.preventDefault();

        // O seu HTML não tem o campo nome, então isso foi removido da validação.
        const cpf = cpfInput.value;
        const phone = phoneInput.value;
        const email = emailInput.value;
        const time = timeDropdown.value;

        if (!cpf || !phone || !email || !time) {
            alert('Por favor, preencha todos os campos obrigatórios.');
            return;
        }

        if (!validateCPF(cpf)) {
            alert('Por favor, insira um CPF válido.');
            return;
        }

        if (!validatePhone(phone)) {
            alert('Por favor, insira um telefone válido no formato (xx) xxxxx-xxxx.');
            return;
        }

        if (!validateEmail(email)) {
             alert('Por favor, insira um e-mail válido.');
             return;
        }

        if (!selectedDay) {
            alert('Por favor, selecione uma data no calendário.');
            return;
        }

        try {
            const scheduledDates = getScheduledDates();
            if (!scheduledDates[selectedDay]) {
                scheduledDates[selectedDay] = [];
            }
            scheduledDates[selectedDay].push(time);
            saveScheduledDates(scheduledDates);

            scheduleForm.reset();
            formContainer.style.display = 'none';
            selectedDay = null;

            renderCalendar();
            modal.style.display = 'block';

        } catch (error) {
            console.error('Erro ao salvar agendamento:', error);
            alert('Erro ao agendar. Tente novamente.');
        }
    };

    // --- Event Listeners ---
    prevMonthButton.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    nextMonthButton.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    scheduleForm.addEventListener('submit', scheduleAppointment);

    closeModal.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    });

    // --- Máscaras para os campos do formulário ---
    const maskCPF = (e) => {
        e.currentTarget.maxLength = 14;
        let value = e.currentTarget.value.replace(/\D/g, "");
        if (value.length > 11) {
            value = value.slice(0, 11);
        }
        value = value.replace(/(\d{3})(\d)/, "$1.$2");
        value = value.replace(/(\d{3})(\d)/, "$1.$2");
        value = value.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
        e.currentTarget.value = value;
    };

    const maskPhone = (e) => {
        e.currentTarget.maxLength = 15;
        let value = e.currentTarget.value.replace(/\D/g, "");
        value = value.replace(/^(\d{2})(\d)/g, "($1) $2");
        value = value.replace(/(\d)(\d{4})$/, "$1-$2");
        e.currentTarget.value = value;
    };

    cpfInput.addEventListener('input', maskCPF);
    phoneInput.addEventListener('input', maskPhone);

    // Inicialização
    renderCalendar();
});