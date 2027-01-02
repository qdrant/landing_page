// Each island supplies the editable Python assignments and the preview function.
// The original Chroma block remains the source for the site's copy button.
const element = (tag, attrs, text) => {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  if (text != null) el.textContent = text;
  return el;
};

const literal = (value, field) => {
  if (field.options) return value;
  return field.decimals ? value.toFixed(field.decimals) : String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '_');
};

function parse(text, field) {
  if (field.options && Object.hasOwn(field.options, text)) return text;
  const number = Number(text.replaceAll('_', ''));
  if (!field.options && /^\d(?:_?\d)*(?:\.\d+)?$/.test(text)
      && number >= field.min && number <= field.max && Number(number.toFixed(field.decimals || 0)) === number) return number;
  const range = field.options ? Object.keys(field.options).join(' or ') : `${field.min} to ${field.max}`;
  throw new Error(`${field.label} must be ${range}.`);
}

class LiveCode extends HTMLElement {
  configure(fields, onChange) {
    this.fields = fields;
    this.onChange = onChange;
    this.pre = this.querySelector('pre');
    this.highlighted = this.pre.querySelector('code');
    this.values = {};
    this.controls = {};
    this.bindings = [];
    const lines = [...this.querySelectorAll('.line')];
    for (const [name, field] of Object.entries(fields)) {
      const line = lines.find(el => {
        const text = el.textContent.trim();
        return field.optional ? text === name + ',' : text.startsWith(name + ' = ') || text.startsWith(name + '=');
      });
      if (!line) throw new Error(`Missing setting: ${name}`);
      if (field.optional) {
        this.values[name] = true;
        this.bindings.push({ name, token: line, source: line.textContent });
        continue;
      }
      const token = field.options
        ? [...line.querySelectorAll('span')].find(el => Object.hasOwn(field.options, el.textContent))
        : line.querySelector('.mi, .mf');
      const value = parse(token.textContent, field);
      this.values[name] = value;
      line.classList.add('live-code__setting');
      if (field.options && field.linked) {
        const keyword = [...this.querySelectorAll('.n')].find(el => el.textContent === field.options[value]);
        this.bindings.push({ name, token: keyword, linked: true });
      }
      this.bindings.push({ name, token });
    }

    // Capture the fixed parts once. Edits to the full source are compared with
    // the same snippet, never interpreted with eval or sent to a server.
    this.defaults = { ...this.values };
    this.bindings.forEach(({ token }, i) => { token.textContent = `@@${i}@@`; });
    const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = escape(this.pre.textContent).replace(/@@(\d+)@@/g, (_, i) => {
      const { source } = this.bindings[i];
      return source ? `(?<field${i}>${escape(source)})?` : `(?<field${i}>[^\\n]*?)`;
    });
    this.pattern = new RegExp('^' + pattern.trimEnd() + '$');
    for (const binding of this.bindings) {
      if (!binding.linked) this.install(binding);
    }

    const bar = element('div', { class: 'live-code__bar' });
    this.message = element('span', { role: 'status' });
    const reset = element('button', { type: 'button' }, 'Reset');
    const edit = element('button', { type: 'button', 'aria-expanded': 'false' }, 'Edit source');
    this.source = element('textarea', { 'aria-label': 'Python source', spellcheck: 'false', wrap: 'off', hidden: '' });
    bar.append(this.message, reset, edit);
    this.pre.after(this.source);
    this.pre.parentElement.before(bar);
    const close = () => {
      this.pre.replaceChildren(this.highlighted);
      this.source.hidden = true;
      this.pre.hidden = false;
      edit.textContent = 'Edit source';
      edit.setAttribute('aria-expanded', 'false');
    };
    reset.onclick = () => {
      close();
      this.set(this.defaults);
    };
    edit.onclick = () => {
      if (this.source.hidden) {
        this.source.value = this.pre.textContent;
        this.source.hidden = false;
        this.pre.textContent = this.source.value;
        this.pre.hidden = true;
        edit.textContent = 'Done';
        this.message.textContent = `Preview changes to ${Object.keys(this.fields).join(', ')}.`;
        edit.setAttribute('aria-expanded', 'true');
        this.source.focus();
      } else if (this.applySource()) close();
    };
    this.source.oninput = () => {
      this.pre.textContent = this.source.value;
      this.applySource();
    };
    this.hidden = false;
    this.set(this.defaults);
  }

  install({ name, token, source }) {
    const field = this.fields[name];
    if (field.optional) {
      const checkbox = element('input', { type: 'checkbox', 'aria-label': field.label });
      checkbox.onchange = () => this.set({ [name]: checkbox.checked });
      const label = element('label', { class: 'live-code__optional', 'data-source': source.trim() });
      label.style.setProperty('--indent', (source.length - source.trimStart().length) + 'ch');
      label.append(checkbox, document.createTextNode(source));
      token.replaceChildren(label);
      this.controls[name] = checkbox;
      return;
    }
    const attrs = { 'aria-label': field.label, class: 'live-code__control' };
    let control;
    if (field.options) {
      control = element('select', attrs);
      for (const option of Object.keys(field.options)) {
        // Labels render in the dropdown without adding other choices to textContent.
        control.append(element('option', { value: option, label: option }));
      }
      control.onchange = () => this.set({ [name]: control.value });
    } else {
      control = element('input', { ...attrs, type: 'text', inputmode: field.decimals ? 'decimal' : 'numeric', autocomplete: 'off' });
      let original;
      control.onfocus = () => { original = this.values[name]; control.select(); };
      control.oninput = () => {
        try {
          this.set({ [name]: parse(control.value.trim(), field) });
        } catch (error) {
          control.setAttribute('aria-invalid', 'true');
          this.error(error.message);
        }
      };
      control.onkeydown = event => {
        if (event.key === 'Escape') this.set({ [name]: original });
        if (event.key === 'Escape' || event.key === 'Enter') control.blur();
      };
      control.onblur = () => {
        control.value = literal(this.values[name], field);
        control.removeAttribute('aria-invalid');
        this.error('');
      };
    }
    this.controls[name] = control;
    token.hidden = true;
    token.after(control);
  }

  error(message) {
    this.message.textContent = message || 'Python';
    this.toggleAttribute('data-invalid', Boolean(message));
    const copy = this.querySelector('.copy-code');
    if (copy) copy.disabled = this.source.hidden && Boolean(message);
  }

  applySource() {
    try {
      // Compare only the fixed code. Numeric formatting such as 5000 vs
      // 5_000 is immaterial, but changes to the query itself need Qdrant.
      const match = this.pattern.exec(this.source.value.trimEnd());
      const paused = 'Preview paused. Copy custom code to run locally or reset.';
      if (!match) throw new Error(paused);
      const updates = {};
      for (const [index, { name, linked }] of this.bindings.entries()) {
        const text = match.groups[`field${index}`];
        const field = this.fields[name];
        if (!linked) updates[name] = field.optional ? Boolean(text) : parse(text, field);
      }
      for (const [index, { name, linked }] of this.bindings.entries()) {
        if (linked && match.groups[`field${index}`] !== this.fields[name].options[updates[name]]) throw new Error(paused);
      }
      this.update(updates);
      return true;
    } catch (error) {
      this.error(error.message);
      return false;
    }
  }

  set(patch) {
    // Keep custom source intact if a reader moves an external slider.
    if (!this.source.hidden && this.hasAttribute('data-invalid')) {
      this.onChange({ ...this.values });
      return;
    }
    this.update(patch);
  }

  update(patch) {
    Object.assign(this.values, patch);
    this.error('');
    for (const { name, token, linked, source } of this.bindings) {
      const field = this.fields[name];
      const value = this.values[name];
      if (field.optional) {
        const checkbox = this.controls[name];
        checkbox.checked = value;
        // Only active lines contribute to the site's textContent-based copy.
        checkbox.nextSibling.data = value ? source : '';
        continue;
      }
      const text = literal(value, field);
      token.textContent = linked ? field.options[value] : text;
      if (linked) continue;
      const control = this.controls[name];
      control.removeAttribute('aria-invalid');
      if (control !== document.activeElement) control.value = text;
    }
    if (!this.source.hidden && document.activeElement !== this.source) {
      this.source.value = this.highlighted.textContent;
      this.pre.textContent = this.source.value;
    }
    this.onChange({ ...this.values });
  }
}

customElements.define('qdrant-live-code', LiveCode);
