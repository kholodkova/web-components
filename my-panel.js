class MyPanel extends HTMLElement {
  #shadow;
  #headerEl;
  #subHeaderEl;
  #contentEl;

  static observedAttributes = ['header', 'sub-header'];

  constructor() {
    super();
    this.#shadow = this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.#createTemplate();
    this.#setupEventListeners();
    this.#updateHeader();
    this.#updateSubHeader();
  }

  #createTemplate() {
    const template = document.createElement('template');
    template.innerHTML = `
      <style>
        :host {
          display: block;
          border: 1px solid #dee2e6;
          border-radius: 6px;
          background: #fff;
        }
        .panel-header {
          padding: 1rem 1.25rem;
          background: #f8f9fa;
          border-bottom: 1px solid #dee2e6;
          font-weight: 500;
          cursor: pointer;
        }
        .panel-sub-header {
          font-size: 0.875rem;
          color: #6c757d;
          font-weight: normal;
        }
        .panel-content {
          padding: 1.25rem;
        }
        .panel-collapsed .panel-content {
          display: none;
        }
      </style>
      <div class="panel">
        <div class="panel-header">
          <slot name="header">
            <span class="header-text">Panel</span>
          </slot>
          <span class="panel-sub-header"></span>
        </div>
        <div class="panel-content">
          <slot></slot>
        </div>
      </div>
    `;

    this.#shadow.appendChild(template.content.cloneNode(true));

    this.#headerEl = this.#shadow.querySelector('.header-text');
    this.#subHeaderEl = this.#shadow.querySelector('.panel-sub-header');
    this.#contentEl = this.#shadow.querySelector('.panel-content');
  }

  #setupEventListeners() {
    this.#shadow.querySelector('.panel-header').addEventListener('click', () => this.#togglePanel());
  }

  #togglePanel() {
    this.classList.toggle('panel-collapsed');
  }

  // Вызывается при изменении наблюдаемых атрибутов
  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'header') {
      this.#updateHeader();
    } else if (name === 'sub-header') {
      this.#updateSubHeader();
    }
  }

  #updateHeader() {
    const headerValue = this.getAttribute('header');
    if (this.#headerEl) {
      if (headerValue !== null) {
        this.#headerEl.textContent = headerValue;
      } else {
        // Значение по умолчанию, если атрибут отсутствует
        this.#headerEl.textContent = 'Дефолтный header компонента my-panel';
      }
    }
  }

  #updateSubHeader() {
    const subHeaderValue = this.getAttribute('sub-header');
    if (this.#subHeaderEl) {
      if (subHeaderValue !== null) {
        this.#subHeaderEl.textContent = subHeaderValue;
        this.#subHeaderEl.style.display = 'block';
      } else {
        this.#subHeaderEl.style.display = 'none';
      }
    }
  }
}
