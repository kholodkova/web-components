class MySelect extends HTMLElement {
  #selectButton;
  #selectPopup;
  #selectPopupSearch;
  #optionsBox;
  #shadow;
  #selectedValues = new Set();

  constructor() {
    super();
  }

  connectedCallback() {
    this.#shadow = this.attachShadow({ mode: "open" });
    this.#createTemplate();
    this.#setupEventListeners();
  }

  #createTemplate() {
    const template = document.createElement('template');
    template.innerHTML = `
      <style>
        :host {
          position: relative;
          display: inline-block;
          font-family: var(--select-font-family, Arial, sans-serif);
          width: var(--select-width, 100%);
          --select-border-color: var(--select-border-color, #ced4da);
          --select-background: var(--select-background, #fff);
          --select-text-color: var(--select-text-color, #495057);
          --select-hover-bg: var(--select-hover-bg, #f8f9fa);
          --select-shadow: var(--select-shadow, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
          --select-border-radius: var(--select-border-radius, 6px);
          --select-padding: var(--select-padding, 0.5rem 0.75rem);
          --select-font-size: var(--select-font-size, 14px);
          --select-search-border-focus: var(--select-search-border-focus, #86b7fe);
          --select-search-shadow-focus: var(--select-search-shadow-focus, 0 0 0 0.2rem rgba(134, 183, 254, 0.25));
        }

        .select-button {
          width: 100%;
          padding: var(--select-padding);
          border: 1px solid var(--select-border-color);
          background-color: var(--select-background);
          color: var(--select-text-color);
          font-size: var(--select-font-size);
          border-radius: var(--select-border-radius);
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          position: relative;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .select-button:hover {
          border-color: #86b7fe;
          box-shadow: 0 0 0 0.2rem rgba(134, 183, 254, 0.25);
        }

        .select-button::after {
          content: '▼';
          font-size: 0.75em;
          color: #6c757d;
          transition: transform 0.2s;
        }

        .select-popup.open .select-button::after {
          transform: rotate(180deg);
        }

        .select-popup {
          display: none;
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: var(--select-background);
          border: 1px solid #dee2e6;
          border-radius: var(--select-border-radius);
          box-shadow: var(--select-shadow);
          z-index: 1000;
          margin-top: 0.25rem;
        }

        .select-popup.open {
          display: block;
        }

        .select-popup-search {
          width: 100%;
          padding: 0.5rem;
          border: 1px solid #e9ecef;
          box-sizing: border-box;
          font-size: var(--select-font-size);
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .select-popup-search:focus {
          border-color: var(--select-search-border-focus);
          box-shadow: var(--select-search-shadow-focus);
        }

        .select-popup-options {
          max-height: 200px;
          overflow-y: auto;
        }

        .option {
          padding: 0.5rem 0.75rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          border-bottom: 1px solid #f8f9fa;
        }

        .option:hover {
          background-color: var(--select-hover-bg);
        }

        .option input[type="checkbox"] {
          margin: 0;
        }

        .selected-tokens {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem;
          margin-bottom: 0.5rem;
        }
        .token {
          background: #e9ecef;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 13px;
        }
        .token-remove {
          color: #6c757d;
          cursor: pointer;
        }
      </style>
      <button class="select-button"><!--Здесь будет выбранная опция--></button>
      <div class="select-popup">
        <slot name="search">
          <input placeholder="Search..." class="select-popup-search" />
        </slot>
        <div class="selected-tokens"></div>
        <div class="select-popup-options"><!--Здесь будет список опций--></div>
      </div>
    `;

    this.#shadow.appendChild(template.content.cloneNode(true));

    this.#selectButton = this.#shadow.querySelector('.select-button');
    this.#selectPopup = this.#shadow.querySelector('.select-popup');
    this.#selectPopupSearch = this.#shadow.querySelector('.select-popup-search') || this.#shadow.querySelector('[slot="search"] input');
    this.#optionsBox = this.#shadow.querySelector('.select-popup-options');

    const optionElements = Array.from(this.querySelectorAll('option'));

    if (!optionElements.length) return;

    const optionsData = optionElements.map(option => ({
      value: option.value,
      textContent: option.textContent
    }));

    const renderedOptions = this.#renderOptions(optionsData);

    // Заменяем старый контейнер на новый
    this.#optionsBox.replaceWith(renderedOptions);
    // Обновляем ссылку на контейнер
    this.#optionsBox = renderedOptions;

    optionElements.forEach(option => this.removeChild(option));
  }

  #renderOptions(options) {
    // Создаём контейнер .select-popup-options
    const container = document.createElement('div');
    container.className = 'select-popup-options';

    // Шаблон для одной опции
    const template = document.createElement('template');
    template.innerHTML = `<label class="option"><input type="checkbox"><span></span></label>`;

    options.forEach(option => {
      const optionEl = template.content.firstElementChild.cloneNode(true);
      optionEl.dataset.value = option.value;
      // Заполняем текст в span
      optionEl.querySelector('span').textContent = option.textContent;

      const checkbox = optionEl.querySelector('input[type="checkbox"]');
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
          this.#selectedValues.add(option.value);
        } else {
          this.#selectedValues.delete(option.value);
        }
        this.#updateButtonText();
        this.#updateTokens();
        this.value = Array.from(this.#selectedValues).join(',');
      });

      container.appendChild(optionEl);
    });

    return container; // Возвращаем div.select-popup-options
  }

  #setupEventListeners() {
    // Открытие/закрытие по клику на кнопку
    this.#selectButton.addEventListener('click', (e) => {
      e.stopPropagation(); // Предотвращаем распространение события
      this.#togglePopup();
    });

    // Фильтрация при вводе
    if (this.#selectPopupSearch) {
      this.#selectPopupSearch.addEventListener('input', (e) => {
        this.#filterOptions(e.target.value);
      });
    }

    // Закрытие по клику вне компонента
    document.addEventListener('click', (e) => {
      if (!this.contains(e.target) && this.#isOpen()) {
        this.#closePopup();
      }
    });
  }

  #togglePopup() {
    if (this.#isOpen()) {
      this.#closePopup();
    } else {
      this.#openPopup();
    }
  }

  #filterOptions(searchTerm) {
    const options = this.#optionsBox.querySelectorAll('.option');
    const term = searchTerm.toLowerCase();

    options.forEach(optionEl => {
      const text = optionEl.querySelector('span').textContent.toLowerCase();
      if (text.includes(term)) {
        optionEl.style.display = 'flex';
      } else {
        optionEl.style.display = 'none';
      }
    });
  }

  #openPopup() {
    this.#selectPopup.classList.add('open');
    // Фокусируем поле поиска при открытии
    if (this.#selectPopupSearch) {
      setTimeout(() => this.#selectPopupSearch.focus(), 0);
    }
  }

  #closePopup() {
    this.#selectPopup.classList.remove('open');
  }

  #isOpen() {
    return this.#selectPopup.classList.contains('open');
  }

  #updateButtonText() {
    if (this.#selectedValues.size === 0) {
      this.#selectButton.textContent = 'Выберите опции';
    } else if (this.#selectedValues.size === 1) {
      const selectedValue = Array.from(this.#selectedValues)[0];
      const optionEl = this.#optionsBox.querySelector(`[data-value="${selectedValue}"]`);
      const text = optionEl ? optionEl.querySelector('span').textContent : selectedValue;
      this.#selectButton.textContent = text;
    } else {
      this.#selectButton.textContent = `${this.#selectedValues.size} выбрано`;
    }
  }

  #updateTokens() {
    const tokensContainer = this.#shadow.querySelector('.selected-tokens');
    tokensContainer.innerHTML = '';

    Array.from(this.#selectedValues).forEach(value => {
      const optionEl = this.#optionsBox.querySelector(`[data-value="${value}"]`);
      const text = optionEl ? optionEl.querySelector('span').textContent : value;

      const tokenEl = document.createElement('div');
      tokenEl.className = 'token';
      tokenEl.innerHTML = `
        <span>${text}</span>
        <span class="token-remove">×</span>
      `;

      tokenEl.querySelector('.token-remove').addEventListener('click', () => {
        this.#selectedValues.delete(value);
        this.#updateButtonText();
        this.#updateTokens();
        this.value = Array.from(this.#selectedValues).join(',');
        // Снимаем выбор с соответствующего чекбокса
        const checkbox = this.#optionsBox.querySelector(`[data-value="${value}"] input[type="checkbox"]`);
        if (checkbox) checkbox.checked = false;
      });

      tokensContainer.appendChild(tokenEl);
    });
  }
}

