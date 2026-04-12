class MySelect extends HTMLElement {
  #selectButton;
  #selectPopup;
  #selectPopupSearch;
  #optionsBox;

  constructor() {
    super();
  }

  connectedCallback() {
    this.#createTemplate();
  }

  #createTemplate() {
    const template = document.createElement('template');
    template.innerHTML = `
      <button class="select-button"><!--Здесь будет выбранная опция--></button>
      <div class="select-popup">
        <input placeholder="Search..." class="select-popup-search" />
        <div class="select-popup-options"><!--Здесь будет список опций--></div>
      </div>
    `;

    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(template.content.cloneNode(true));

    this.#selectButton = this.shadowRoot.querySelector('.select-button');
    this.#selectPopup = this.shadowRoot.querySelector('.select-popup');
    this.#selectPopupSearch = this.shadowRoot.querySelector('.select-popup-search');
    this.#optionsBox = this.shadowRoot.querySelector('.select-popup-options');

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
}

