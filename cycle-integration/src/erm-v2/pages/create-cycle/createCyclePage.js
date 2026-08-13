import React, { useState } from 'react';
import { DatePicker, Input, Select } from '../../../design-system/eds.js';
import { PRODUCTS, addCycle, getCreateProcesses } from '../../data/mockData.js';

const INITIAL_FORM = {
  product: '',
  name: '',
  start: '',
  end: '',
  deploy: '',
};

function fmtDateValue(d) {
  if (!d) return '';
  const x = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(x.getTime())) return String(d);
  return `${x.getFullYear()}.${String(x.getMonth() + 1).padStart(2, '0')}.${String(x.getDate()).padStart(2, '0')}`;
}

function AddLink({ label }) {
  return (
    <button type="button" className="lk-sa">
      <svg className="i12" aria-hidden="true">
        <use href="#i-add" />
      </svg>
      {label}
    </button>
  );
}

function CreateCyclePage({ onNavigate, onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const processes = getCreateProcesses();

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  }

  function validate() {
    const next = {};
    if (!form.product) next.product = 'Select a product';
    if (!form.name.trim()) next.name = 'Enter a description';
    if (!form.start) next.start = 'Enter start date';
    if (!form.end) next.end = 'Enter authoring deadline';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    const created = addCycle({ ...form, product: form.product || PRODUCTS[0] });
    if (onCreated) onCreated(created);
    onNavigate('/erm-v2/cycle-management');
  }

  function resetForm() {
    setForm(INITIAL_FORM);
    setErrors({});
  }

  return (
    <>
      <div className="ccyc-wrap" style={{ margin: '0 auto' }}>
        <div className="ccyc-head">
          <div className="ccyc-head__main">
            <h1 className="ccyc-head__title font-heading-lg">Open New Cycle</h1>
            <p className="ccyc-head__desc">
              Create a new cycle by setting the product, authoring schedule, and participating teams.
              Once created, owners can start writing specs.
            </p>
          </div>
        </div>

        <form className="ccyc-form" onSubmit={handleSubmit}>
          <section className="fsec">
            <div>
              <h2 className="fsec__title">Basic Info</h2>
              <p className="fsec__desc">Specify which product and which cycle this is.</p>
            </div>
            <div className="fsec__body">
              <div className={`fld${errors.name ? ' is-err' : ''}`} data-fld="name">
                <label className="fl font-label-sm" htmlFor="cycle-name">
                  Description
                  <span className="req">*</span>
                </label>
                <div className="inp-wrap">
                  <Input
                    id="cycle-name"
                    value={form.name}
                    onChange={(v) => updateField('name', v)}
                    placeholder="e.g. H2 2026 regular planning"
                  />
                </div>
                {errors.name ? (
                  <div className="fld-err font-label-sm">{errors.name}</div>
                ) : null}
              </div>
              <div className={`fld${errors.product ? ' is-err' : ''}`} data-fld="product">
                <label className="fl font-label-sm" htmlFor="cycle-product">
                  Product
                  <span className="req">*</span>
                </label>
                <Select
                  id="cycle-product"
                  value={form.product}
                  onChange={(v) => updateField('product', v)}
                  placeholder="Select a product"
                  options={PRODUCTS.map((p) => ({ value: p, label: p }))}
                />
                {errors.product ? (
                  <div className="fld-err font-label-sm">{errors.product}</div>
                ) : null}
              </div>
            </div>
          </section>

          <section className="fsec">
            <div>
              <h2 className="fsec__title">Schedule</h2>
              <p className="fsec__desc">
                Specify the planned dates for start, deadline, and deployment. These can be edited
                later on the detail page.
              </p>
            </div>
            <div className="fsec__body">
              <div className="ncyc__dates">
                <div className={`fld${errors.start ? ' is-err' : ''}`}>
                  <label className="fl font-label-sm">
                    Start date
                    <span className="req">*</span>
                  </label>
                  <DatePicker
                    value={form.start}
                    onChange={(d) => updateField('start', fmtDateValue(d))}
                    width="100%"
                  />
                  {errors.start ? (
                    <div className="fld-err font-label-sm">{errors.start}</div>
                  ) : null}
                </div>
                <div className={`fld${errors.end ? ' is-err' : ''}`}>
                  <label className="fl font-label-sm">
                    Authoring deadline
                    <span className="req">*</span>
                  </label>
                  <DatePicker
                    value={form.end}
                    onChange={(d) => updateField('end', fmtDateValue(d))}
                    width="100%"
                  />
                  {errors.end ? (
                    <div className="fld-err font-label-sm">{errors.end}</div>
                  ) : null}
                </div>
                <div className="fld">
                  <label className="fl font-label-sm">Planned deployment date</label>
                  <DatePicker
                    value={form.deploy}
                    onChange={(d) => updateField('deploy', fmtDateValue(d))}
                    width="100%"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="fsec">
            <div>
              <h2 className="fsec__title">Organization Leads</h2>
              <p className="fsec__desc">Specify the review and approval line for this cycle.</p>
            </div>
            <div className="fsec__body">
              <div className="org-list">
                <div className="org-row">
                  <span className="org-row__lb font-label-sm">
                    Section Chief
                    <span className="req">*</span>
                  </span>
                  <div className="pfield" data-mode="single">
                    <AddLink label="Add" />
                  </div>
                </div>
                <div className="org-row">
                  <span className="org-row__lb font-label-sm">
                    Advisor
                    <span className="req">*</span>
                  </span>
                  <div className="pfield" data-mode="multi">
                    <AddLink label="Add" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="fsec">
            <div>
              <h2 className="fsec__title">Process Leads &amp; Owners</h2>
              <p className="fsec__desc">
                Every process needs one authoring lead and at least one owner. Search by name,
                title, or department to add.
              </p>
            </div>
            <div className="fsec__body">
              <div className="pmatrix">
                <div className="pmatrix__row pmatrix__head">
                  <span className="pmatrix__h">Process</span>
                  <span className="pmatrix__h">
                    Lead
                    <span className="req">*</span>
                  </span>
                  <span className="pmatrix__h">
                    Owner
                    <span className="req">*</span>
                  </span>
                </div>
                {processes.map((name) => (
                  <div className="pmatrix__row" key={name}>
                    <span className="pmatrix__cell pmatrix__proc">{name}</span>
                    <span className="pmatrix__cell">
                      <div className="pfield" data-mode="single">
                        <AddLink label="Add" />
                      </div>
                    </span>
                    <span className="pmatrix__cell">
                      <div className="pfield" data-mode="multi">
                        <AddLink label="Add" />
                      </div>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </form>
        <div style={{ height: 24 }} />
      </div>

      <div className="actionbar is-sticky">
        <div className="actionbar__inner" style={{ maxWidth: 'var(--w-narrow)' }}>
          <button className="btn bg btn-md" type="button" onClick={resetForm}>
            <svg className="i16" aria-hidden="true">
              <use href="#i-refresh" />
            </svg>
            Reset
          </button>
          <div className="actionbar__actions">
            <button
              className="btn bg btn-md"
              type="button"
              onClick={() => onNavigate('/erm-v2/cycle-management')}
            >
              Cancel
            </button>
            <button className="btn bs btn-md" type="button" onClick={handleSubmit}>
              Create Cycle
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default CreateCyclePage;
