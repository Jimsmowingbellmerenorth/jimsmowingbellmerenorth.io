document.addEventListener('DOMContentLoaded', function() {
    const serviceSelect = document.getElementById('service');
    const dynamicInput = document.getElementById('dynamic-input');
    const dynamicLabel = document.getElementById('dynamic-label');
    const dynamicValue = document.getElementById('dynamic-value');
    const testPrice = document.getElementById('test-price');
    const windowOptions = document.getElementById('window-options');
    const serviceNote = document.getElementById('service-note');

    // Show dynamic field on load for default "mowing"
    if (serviceSelect.value === 'mowing') {
        dynamicInput.style.display = 'flex';
        dynamicValue.setAttribute('required', 'required');
        dynamicLabel.textContent = getDynamicLabel('mowing');
    }

    // Update dynamic field, options, and price on service change or input
    serviceSelect.addEventListener('change', function() {
        const service = this.value;

        // Clear the dynamic value input and service note when service changes
        dynamicValue.value = '';
        serviceNote.textContent = '';

        if (service === 'gardening') {
            dynamicInput.style.display = 'none';
            dynamicValue.removeAttribute('required');
            windowOptions.style.display = 'none';
            testPrice.textContent = '';
        } else if (service === 'window-cleaning') {
            dynamicInput.style.display = 'flex';
            dynamicValue.setAttribute('required', 'required');
            dynamicLabel.textContent = getDynamicLabel(service);
            windowOptions.style.display = 'flex';
            updateTestPrice(service, dynamicValue.value); // Update price on initial service change
        } else {
            dynamicInput.style.display = 'flex';
            dynamicValue.setAttribute('required', 'required');
            dynamicLabel.textContent = getDynamicLabel(service);
            windowOptions.style.display = 'none';
            updateTestPrice(service, dynamicValue.value); // Update price on initial service change
        }

        // Set service note based on selected service
        if (service === 'gutter-cleaning') {
            serviceNote.textContent = 'Includes debris removal, downpipe flush, inspection for damage/leaks, and a photo report (before/after) of gutters and roof condition.';
        } else if (service === 'pressure-washing') {
            serviceNote.textContent = 'We use an eco-friendly soak to loosen dirt, moss, and stains, followed by a high-pressure 3000 PSI wash for a thorough clean. Includes before/after photos and a free surface inspection for lasting protection on driveways, paths, and more.';
        }
    });

    // Update test price in real-time as user types
    dynamicValue.addEventListener('input', function() {
        const service = serviceSelect.value;
        updateTestPrice(service, this.value);
    });

    // Update test price when window options change
    const windowCheckboxes = document.getElementsByName('window-option');
    windowCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            if (serviceSelect.value === 'window-cleaning') {
                updateTestPrice(serviceSelect.value, dynamicValue.value);
            }
        });
    });

    document.getElementById('service-form').addEventListener('submit', function(event) {
        event.preventDefault();

        // Get form values
        const fullName = document.getElementById('full-name').value;
        const address = document.getElementById('address').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const service = document.getElementById('service').value;
        const dynamicValueInput = parseFloat(document.getElementById('dynamic-value').value) || 0;
        const windowOptions = document.getElementsByName('window-option');

        if (!fullName || !address || !email || !phone || !service) {
            alert('Please fill in all required fields before requesting a quote.');
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Please enter a valid email address.');
            return;
        }

        // Calculate quote
        let quote = '';
        let multiplier = 1;
        if (service === 'window-cleaning') {
            const selectedOptions = Array.from(windowOptions).filter(option => option.checked);
            if (dynamicValueInput <= 0) {
                alert('Please enter a valid number of windows (greater than 0).');
                return;
            }
            if (selectedOptions.length === 0) {
                alert('Please select at least one option (Inside or Outside).');
                return;
            }
            if (selectedOptions.length === 2) { // Both Inside and Outside selected
                multiplier = 2; // Double price
            }
            const calculatedBaseCharge = 50 * dynamicValueInput * multiplier;
            const baseCharge = Math.max(150, calculatedBaseCharge); // Minimum charge of $150
            const gst = baseCharge * 0.10; // 10% GST
            const totalWithGST = baseCharge + gst;
            const optionText = multiplier === 2 ? 'Inside and Outside' : selectedOptions[0].value.charAt(0).toUpperCase() + selectedOptions[0].value.slice(1);
            quote = `Your quote for ${service.replace('-', ' ')} is $${baseCharge.toFixed(2)} + $${gst.toFixed(2)} GST = $${totalWithGST.toFixed(2)} for ${dynamicValueInput} windows (${optionText}).`;
        } else if (service === 'mowing') {
            let baseCharge;
            if (dynamicValueInput <= 750) {
                baseCharge = 100; // Minimum charge for properties up to 750 m²
            } else if (dynamicValueInput <= 2083) { // Approx. where $300 before GST is reached
                baseCharge = 100 + (dynamicValueInput - 750) * 0.15; // Scale from 750 m²
            } else if (dynamicValueInput <= 3000) {
                baseCharge = 300; // Cap at $300 before GST up to 3000 m²
            } else if (dynamicValueInput <= 8000) {
                baseCharge = 300 + (dynamicValueInput - 3000) * 0.04; // Incremental increase up to 8000 m²
            } else {
                baseCharge = 500 + (dynamicValueInput - 8000) * 0.0375; // Scale continuously above 8000 m²
            }
            const totalBeforeGST = baseCharge;
            const gst = totalBeforeGST * 0.10; // 10% GST
            const totalWithGST = totalBeforeGST + gst;
            quote = `Your quote for ${service} is $${totalBeforeGST.toFixed(2)} + $${gst.toFixed(2)} GST = $${totalWithGST.toFixed(2)} for a ${dynamicValueInput} m² property.`;
        } else if (service === 'gutter-cleaning') {
            if (dynamicValueInput <= 0) {
                alert('Please enter a valid length of gutters (greater than 0 meters).');
                return;
            }
            const baseUpTo60 = Math.min(60, dynamicValueInput) * 6.65; // $6.65 per meter up to 60m
            const additionalMeters = Math.max(0, dynamicValueInput - 60); // Meters over 60
            const calculatedBaseCharge = baseUpTo60 + (additionalMeters * 5); // $5 per meter over 60m
            const baseCharge = Math.max(250, calculatedBaseCharge); // Minimum callout of $250
            const gst = baseCharge * 0.10; // 10% GST
            const totalWithGST = baseCharge + gst;
            quote = `Your quote for ${service.replace('-', ' ')} is $${baseCharge.toFixed(2)} + $${gst.toFixed(2)} GST = $${totalWithGST.toFixed(2)} for ${dynamicValueInput} meters of gutters (single-story, includes debris removal, downpipe flush, inspection, and photo report).`;
        } else if (service === 'pressure-washing') {
            if (dynamicValueInput <= 0) {
                alert('Please enter a valid area (greater than 0 m²).');
                return;
            }
            let baseCharge;
            if (dynamicValueInput <= 80) {
                baseCharge = dynamicValueInput * 5.00; // $5.00 per m² up to 80 m²
            } else if (dynamicValueInput <= 150) {
                baseCharge = (80 * 5.00) + ((dynamicValueInput - 80) * 3.00); // $5.00 for first 80 m², $3.00 for 80-150 m²
            } else {
                baseCharge = (80 * 5.00) + (70 * 3.00) + ((dynamicValueInput - 150) * 2.00); // $5.00 for 0-80, $3.00 for 80-150, $2.00 for >150 m²
            }
            baseCharge = Math.max(350, baseCharge); // Minimum charge of $350
            const gst = baseCharge * 0.10; // 10% GST
            const totalWithGST = baseCharge + gst;
            quote = `Your quote for ${service.replace('-', ' ')} is $${baseCharge.toFixed(2)} + $${gst.toFixed(2)} GST = $${totalWithGST.toFixed(2)} for ${dynamicValueInput} m² (includes eco-friendly soak, 3000 PSI wash, before/after photos, and surface inspection).`;
        } else {
            // Placeholder for other services (minimum $110 for now, adjust as needed)
            const baseCharge = 100;
            const gst = baseCharge * 0.10;
            const totalWithGST = baseCharge + gst;
            quote = `Your quote for ${service.replace('-', ' ')} is $${baseCharge.toFixed(2)} + $${gst.toFixed(2)} GST = $${totalWithGST.toFixed(2)}. Additional details provided: ${dynamicValueInput}.`;
        }

        // Display quote on the page
        document.getElementById('quote-result').innerText = quote + '\nPlease check your email client to send the quote request.';

        // Prepare email data
        const emailSubject = encodeURIComponent('Quote Request from Jim\'s Mowing Bellmere (North)');
        let emailBody = `Hi ${fullName},\n\nThank you for choosing Jim's Mowing Bellmere (North)! `;
        if (service === 'mowing') {
            emailBody += `We’re excited to provide you with a personalized quote for your mowing service. For your ${dynamicValueInput} m² property, you’ll enjoy a beautifully maintained lawn with our expert mowing service, including edging, mowing, and blowing down, tailored to keep your outdoor space pristine.\n\n`;
        } else if (service === 'gutter-cleaning') {
            emailBody += `We’re thrilled to offer you a quote for our gutter cleaning service. For your ${dynamicValueInput} meters of gutters, our premium single-story service includes debris removal, downpipe flush, and a photo report, ensuring your home stays safe and protected from water damage.\n\n`;
        } else if (service === 'window-cleaning') {
            const selectedOptions = Array.from(windowOptions).filter(option => option.checked);
            const optionText = selectedOptions.length === 2 ? 'Inside and Outside' : selectedOptions[0].value.charAt(0).toUpperCase() + selectedOptions[0].value.slice(1);
            emailBody += `We’re delighted to provide you with a quote for our window cleaning service. For your ${dynamicValueInput} windows, our cleaning service (${optionText}) will bring sparkling clarity to your home, saving you time and effort with a professional touch.\n\n`;
        } else if (service === 'pressure-washing') {
            emailBody += `We’re excited to offer you a quote for our pressure washing service. For your ${dynamicValueInput} m² area, our pressure washing service delivers a thorough clean with eco-friendly methods and a free inspection, enhancing the longevity of your driveways, paths, and more.\n\n`;
        } else {
            emailBody += `We’re pleased to provide you with a quote for our ${service.replace('-', ' ')} service. Additional details: ${dynamicValueInput}.\n\n`;
        }
        emailBody += `Quote: ${quote}\n\nFeel free to reach out with any questions!\n\nDisclaimer: This quote is an estimate and subject to in-person assessment due to variables like property condition and accessibility.\n\nPlease let us know if you’d like to proceed!`;
        const mailtoLink = `mailto:${encodeURIComponent(email)}?subject=${emailSubject}&body=${encodeURIComponent(emailBody)}`;

        // Open email client
        window.location.href = mailtoLink;

        // Log data for future integration
        const quoteData = { fullName, address, email, phone, service: service.replace('-', ' '), dynamicValue: dynamicValueInput, windowOption: service === 'window-cleaning' ? selectedOptions.map(opt => opt.value).join(', ') : '', quote };
        console.log('Data for future integration:', quoteData);
    });
});

// Helper function to get the appropriate label based on service
function getDynamicLabel(service) {
    switch (service) {
        case 'mowing':
            return 'Property Size (m²)';
        case 'window-cleaning':
            return 'Number of Windows';
        case 'gutter-cleaning':
            return 'Length of Gutters (meters)';
        case 'pressure-washing':
            return 'Area (m²)';
        default:
            return 'Additional Details';
    }
}

// Helper function to update the test price in real-time
function updateTestPrice(service, value) {
    const testPrice = document.getElementById('test-price');
    const dynamicValue = parseFloat(value) || 0;
    const windowOptions = document.getElementsByName('window-option');
    let multiplier = 1;

    if (service === 'gardening') {
        testPrice.textContent = '';
    } else if (service === 'mowing' && dynamicValue > 0) {
        let baseCharge;
        if (dynamicValue <= 750) {
            baseCharge = 100; // Minimum charge for properties up to 750 m²
        } else if (dynamicValue <= 2083) { // Approx. where $300 before GST is reached
            baseCharge = 100 + (dynamicValue - 750) * 0.15; // Scale from 750 m²
        } else if (dynamicValue <= 3000) {
            baseCharge = 300; // Cap at $300 before GST up to 3000 m²
        } else if (dynamicValue <= 8000) {
            baseCharge = 300 + (dynamicValue - 3000) * 0.04; // Incremental increase up to 8000 m²
        } else {
            baseCharge = 500 + (dynamicValue - 8000) * 0.0375; // Scale continuously above 8000 m²
        }
        const totalBeforeGST = baseCharge;
        const gst = totalBeforeGST * 0.10; // 10% GST
        const totalWithGST = totalBeforeGST + gst;
        testPrice.textContent = `Test Price: $${totalBeforeGST.toFixed(2)} plus GST ($${gst.toFixed(2)}) = $${totalWithGST.toFixed(2)}`;
    } else if (service === 'window-cleaning') {
        const selectedOptions = Array.from(windowOptions).filter(option => option.checked);
        if (dynamicValue <= 0) {
            testPrice.textContent = 'Test Price: Please enter a valid number of windows (greater than 0)';
            return;
        }
        if (selectedOptions.length === 0) {
            testPrice.textContent = 'Test Price: Please select at least one option (Inside or Outside)';
            return;
        }
        if (selectedOptions.length === 2) { // Both Inside and Outside selected
            multiplier = 2; // Double price
        }
        const calculatedBaseCharge = 50 * dynamicValue * multiplier;
        const baseCharge = Math.max(150, calculatedBaseCharge); // Minimum charge of $150
        const gst = baseCharge * 0.10; // 10% GST
        const totalWithGST = baseCharge + gst;
        const optionText = multiplier === 2 ? 'Inside and Outside' : selectedOptions[0].value.charAt(0).toUpperCase() + selectedOptions[0].value.slice(1);
        testPrice.textContent = `Test Price: $${baseCharge.toFixed(2)} plus GST ($${gst.toFixed(2)}) = $${totalWithGST.toFixed(2)} (${optionText})`;
    } else if (service === 'gutter-cleaning' && dynamicValue > 0) {
        const baseUpTo60 = Math.min(60, dynamicValue) * 6.65; // $6.65 per meter up to 60m
        const additionalMeters = Math.max(0, dynamicValue - 60); // Meters over 60
        const calculatedBaseCharge = baseUpTo60 + (additionalMeters * 5); // $5 per meter over 60m
        const baseCharge = Math.max(250, calculatedBaseCharge); // Minimum callout of $250
        const gst = baseCharge * 0.10; // 10% GST
        const totalWithGST = baseCharge + gst;
        testPrice.textContent = `Test Price: $${baseCharge.toFixed(2)} plus GST ($${gst.toFixed(2)}) = $${totalWithGST.toFixed(2)}`;
    } else if (service === 'pressure-washing' && dynamicValue > 0) {
        let baseCharge;
        if (dynamicValue <= 80) {
            baseCharge = dynamicValue * 5.00; // $5.00 per m² up to 80 m²
        } else if (dynamicValue <= 150) {
            baseCharge = (80 * 5.00) + ((dynamicValue - 80) * 3.00); // $5.00 for first 80 m², $3.00 for 80-150 m²
        } else {
            baseCharge = (80 * 5.00) + (70 * 3.00) + ((dynamicValue - 150) * 2.00); // $5.00 for 0-80, $3.00 for 80-150, $2.00 for >150 m²
        }
        baseCharge = Math.max(350, baseCharge); // Minimum charge of $350
        const gst = baseCharge * 0.10; // 10% GST
        const totalWithGST = baseCharge + gst;
        testPrice.textContent = `Test Price: $${baseCharge.toFixed(2)} plus GST ($${gst.toFixed(2)}) = $${totalWithGST.toFixed(2)}`;
    } else {
        testPrice.textContent = 'Test Price: Not applicable';
    }
}