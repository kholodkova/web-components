class MySelect extends HTMLElement {
  #selectButton;
  #selectPopup;
  #selectPopupSearch;
  #optionsBox;
  #shadow;

  constructor() {
    super();
  }

  connectedCallback() {
    this.#shadow = this.attachShadow({ mode: "open" });
    this.#createTemplate();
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
      </style>
      <button class="select-button"><!--Здесь будет выбранная опция--></button>
      <div class="select-popup">
        <input placeholder="Search..." class="select-popup-search" />
        <div class="select-popup-options"><!--Здесь будет список опций--></div>
      </div>
    `;

    this.#shadow.appendChild(template.content.cloneNode(true));

    this.#selectButton = this.#shadow.querySelector('.select-button');
    this.#selectPopup = this.#shadow.querySelector('.select-popup');
    this.#selectPopupSearch = this.#shadow.querySelector('.select-popup-search');
    this.#optionsBox = this.#shadow.querySelector('.select-popup-options');

    // Обработчик клика для открытия/закрытия
    this.#selectButton.addEventListener('click', () => this.#openPopup());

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
    template.innerHTML = `<label class="option"><input type="checkbox"></label>`;

    options.forEach(option => {
      const optionEl = template.content.firstElementChild.cloneNode(true);
      optionEl.dataset.value = option.value;
      optionEl.appendChild(document.createTextNode(option.textContent));
      container.appendChild(optionEl);
    });

    return container; // Возвращаем div.select-popup-options
  }

  #openPopup() {
    this.#selectPopup.classList.toggle("open");
  }
}

