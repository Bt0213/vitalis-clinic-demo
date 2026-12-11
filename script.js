(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const menuToggle = $('.menu-toggle');
  const navLinks = $('.nav-links');
  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!open));
    navLinks.classList.toggle('is-open', !open);
  });

  $$('.nav-links a').forEach((link) => link.addEventListener('click', () => {
    menuToggle?.setAttribute('aria-expanded', 'false');
    navLinks?.classList.remove('is-open');
  }));

  const speciality = $('#speciality');
  const doctor = $('#doctor');
  const appointmentForm = $('#appointment-form');
  const appointmentDate = $('#appointment-date');
  const confirmation = $('#form-confirmation');
  const mobileInput = $('#mobile');
  const mobileError = $('#mobile-error');
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  if (appointmentDate) appointmentDate.min = today;

  const allDoctorOptions = doctor ? [...doctor.querySelectorAll('option[data-specialty]')].map((option) => option.cloneNode(true)) : [];
  speciality?.addEventListener('change', () => {
    if (!doctor) return;
    const selected = speciality.value;
    doctor.innerHTML = '<option value="">Choose a sample doctor</option>';
    allDoctorOptions
      .filter((option) => !selected || option.dataset.specialty === selected)
      .forEach((option) => doctor.appendChild(option));
  });

  const finderData = {
    general: { department: 'General Medicine', description: 'A first point of contact for everyday health conversations and general enquiries.' },
    skin: { department: 'Dermatology', description: 'A sample pathway for skin, hair and nail care enquiries.' },
    teeth: { department: 'Dental Care', description: 'A sample pathway for routine oral health and dental care enquiries.' },
    children: { department: 'Paediatrics', description: 'A sample pathway for child and family healthcare conversations.' },
    bones: { department: 'Orthopaedics', description: 'A sample pathway for bones, joints, movement and mobility enquiries.' },
    women: { department: "Women's Health", description: 'A sample pathway for private and respectful women’s health enquiries.' }
  };
  const careArea = $('#care-area');
  const finderDepartment = $('#finder-department');
  const finderDescription = $('#finder-description');
  const finderEnquire = $('#finder-enquire');
  const updateFinder = () => {
    const result = finderData[careArea.value] || finderData.general;
    finderDepartment.textContent = result.department;
    finderDescription.textContent = result.description;
    finderEnquire.dataset.service = result.department;
  };
  careArea?.addEventListener('change', updateFinder);
  finderEnquire?.addEventListener('click', () => {
    const service = finderEnquire.dataset.service || 'General Medicine';
    if (speciality) {
      speciality.value = service;
      speciality.dispatchEvent(new Event('change'));
    }
    document.querySelector('#appointment')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $$('.card-link[data-service]').forEach((button) => button.addEventListener('click', () => {
    if (speciality) {
      speciality.value = button.dataset.service;
      speciality.dispatchEvent(new Event('change'));
    }
    document.querySelector('#appointment')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => $('#patient-name')?.focus(), 500);
  }));

  const normalizeMobile = (value) => value.replace(/\D/g, '').replace(/^91/, '');
  mobileInput?.addEventListener('input', () => {
    const digits = normalizeMobile(mobileInput.value);
    mobileError.textContent = digits && !/^[6-9]\d{9}$/.test(digits) ? 'Please enter a valid 10-digit Indian mobile number.' : '';
  });

  appointmentForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    confirmation?.classList.remove('is-visible');
    const data = new FormData(appointmentForm);
    const mobile = normalizeMobile(String(data.get('mobile') || ''));
    mobileError.textContent = '';

    if (!appointmentForm.checkValidity()) {
      appointmentForm.reportValidity();
      return;
    }
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      mobileError.textContent = 'Please enter a valid 10-digit Indian mobile number.';
      mobileInput?.focus();
      return;
    }
    if (String(data.get('appointmentDate')) < today) {
      appointmentDate.setCustomValidity('Please choose today or a future date.');
      appointmentDate.reportValidity();
      appointmentDate.setCustomValidity('');
      return;
    }

    const message = [
      'Hello Vitalis team, I would like to make an appointment enquiry.',
      '',
      `Patient name: ${data.get('patientName')}`,
      `Mobile number: +91 ${mobile}`,
      `Speciality: ${data.get('speciality')}`,
      `Preferred doctor: ${data.get('doctor')}`,
      `Preferred date: ${data.get('appointmentDate')}`,
      `Preferred time: ${data.get('appointmentTime')}`,
      `Message: ${data.get('message') || 'No additional message'}`,
      '',
      'This is an enquiry only. I understand the appointment is not confirmed until the clinic responds.'
    ].join('\n');
    const whatsappUrl = `https://wa.me/918594822012?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    confirmation?.classList.add('is-visible');
    confirmation?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  // Make all same-page buttons feel deliberate without hijacking external links.
  $$('a[href^="#"]').forEach((link) => link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
})();
