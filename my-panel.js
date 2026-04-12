class MyPanel extends HTMLElement {
  #shadow;

  constructor() {
    super();
    this.#shadow = this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.#createTemplate();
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
            <span>${this.getAttribute('header') || 'Panel'}</span>
          </slot>
        </div>
        <div class="panel-content">
          <slot></slot>
        </div>
      </div>
    `;

    this.#shadow.appendChild(template.content.cloneNode(true));

    const headerEl = this.#shadow.querySelector('.panel-header');
    headerEl.addEventListener('click', () => this.#togglePanel());
  }

  #togglePanel() {
    this.classList.toggle('panel-collapsed');
  }
}
