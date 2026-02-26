<template>
  <div v-if="isOpen" class="modal-overlay">
    <div class="modal-content">
      <!-- Modal Header -->
      <div class="modal-header">
        <h2>Terms and Conditions</h2>
        <button class="close-btn" @click="close">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <!-- Modal Body - Scrollable -->
      <div class="modal-body">
        <!-- Section 1 -->
        <section>
          <h3>1. Acceptance of Terms</h3>
          <p>
            By accessing and using the "On The Go" bus booking platform, you accept and agree to be bound by the 
            terms and provision of this agreement. If you do not agree to abide by the above, please do not use 
            this service.
          </p>
        </section>

        <!-- Section 2 -->
        <section>
          <h3>2. Use License</h3>
          <p>
            Permission is granted to temporarily download one copy of the materials (information or software) on 
            "On The Go" for personal, non-commercial transitory viewing only. This is the grant of a license, not 
            a transfer of title, and under this license you may not:
          </p>
          <ul>
            <li>Modifying or copying the materials</li>
            <li>Using the materials for any commercial purpose or for any public display</li>
            <li>Attempting to decompile or reverse engineer any software contained on the platform</li>
            <li>Removing any copyright or other proprietary notations from the materials</li>
            <li>Transferring the materials to another person or "mirroring" the materials on any other server</li>
          </ul>
        </section>

        <!-- Section 3 -->
        <section>
          <h3>3. User Accounts</h3>
          <p>
            You are responsible for maintaining the confidentiality of your account and password. You agree to 
            accept responsibility for all activities that occur under your account. You must notify us immediately 
            of any unauthorized use of your account or any other breach of security.
          </p>
        </section>

        <!-- Section 4 -->
        <section>
          <h3>4. Bus Bookings</h3>
          <p>
            When you book a bus ticket through our platform:
          </p>
          <ul>
            <li>You must provide accurate and complete information</li>
            <li>You are responsible for arriving at the bus stop on time</li>
            <li>Cancellations must be made within the specified time frame</li>
            <li>Refunds are subject to the bus operator's cancellation policy</li>
            <li>We are not responsible for delays or changes by bus operators</li>
          </ul>
        </section>

        <!-- Section 5 -->
        <section>
          <h3>5. Payment</h3>
          <p>
            By completing a purchase, you agree to pay the stated price plus any applicable taxes, fees, and 
            charges. We accept various payment methods at checkout. Please note:
          </p>
          <ul>
            <li>All prices are subject to change without notice</li>
            <li>We reserve the right to refuse or cancel any booking</li>
            <li>Payment information must be accurate and current</li>
            <li>You are responsible for any currency conversion fees</li>
          </ul>
        </section>

        <!-- Section 6 -->
        <section>
          <h3>6. Cancellation & Refund Policy</h3>
          <p>
            Cancellation and refund policies are determined by the individual bus operators. We recommend:
          </p>
          <ul>
            <li>Review the specific operator's policy before booking</li>
            <li>Keeping your booking confirmation for reference</li>
            <li>Contacting the operator directly for cancellation requests</li>
            <li>Understanding that refunds may not be available for last-minute cancellations</li>
          </ul>
        </section>

        <!-- Section 7 -->
        <section>
          <h3>7. Limitation of Liability</h3>
          <p>
            "On The Go" shall not be liable for any indirect, incidental, special, consequential, or punitive 
            damages resulting from the use of or inability to use the platform or the information contained therein, 
            even if we have been advised of the possibility of such damages.
          </p>
        </section>

        <!-- Section 8 -->
        <section>
          <h3>8. Disclaimer</h3>
          <p>
            The materials on "On The Go" are provided on an 'as is' basis. We make no warranties, expressed or 
            implied, and hereby disclaim and negate all other warranties including, without limitation, implied 
            warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of 
            intellectual property or other violation of rights.
          </p>
        </section>

        <!-- Section 9 -->
        <section>
          <h3>9. Limitations</h3>
          <p>
            In no event shall "On The Go", or any of its suppliers, be liable for any damages (including, without 
            limitation, damages for loss of data or profit, or due to business interruption) arising out of the use 
            or inability to use the materials on "On The Go".
          </p>
        </section>

        <!-- Section 10 -->
        <section>
          <h3>10. Accuracy of Materials</h3>
          <p>
            We do not warrant that the materials on our website are accurate, complete, or current. We may make 
            changes to the materials contained on our site at any time without notice. However, we do not make any 
            commitment to update the materials.
          </p>
        </section>

        <!-- Section 11 -->
        <section>
          <h3>11. Links</h3>
          <p>
            We have not reviewed all of the sites linked to our website and are not responsible for the contents of 
            any such linked site. The inclusion of any link does not imply endorsement by us of the site. Use of any 
            such linked website is at the user's own risk.
          </p>
        </section>

        <!-- Section 12 -->
        <section>
          <h3>12. Modifications</h3>
          <p>
            We may revise these terms of service for our website at any time without notice. By using this website, 
            you are agreeing to be bound by the then current version of these terms of service.
          </p>
        </section>

        <!-- Section 13 -->
        <section>
          <h3>13. Governing Law</h3>
          <p>
            These terms and conditions are governed by and construed in accordance with the laws of Rwanda, and you 
            irrevocably submit to the exclusive jurisdiction of the courts located in Rwanda.
          </p>
        </section>

        <!-- Section 14 -->
        <section>
          <h3>14. Contact Us</h3>
          <p>
            If you have any questions about these Terms and Conditions, please contact us at:
          </p>
          <ul>
            <li>Email: support@onthego.rw</li>
            <li>Phone: +250 (0) 788 123 456</li>
            <li>Address: Kigali, Rwanda</li>
          </ul>
        </section>
      </div>

      <!-- Modal Footer -->
      <div class="modal-footer">
        <button class="btn-cancel" @click="close">Close</button>
        <button class="btn-accept" @click="accept">I Accept</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close', 'accept'])

const close = () => {
  emit('close')
}

const accept = () => {
  emit('accept')
  close()
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  max-width: 700px;
  width: 100%;
  max-height: 90vh;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(50px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Modal Header */
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px;
  border-bottom: 1px solid #e0e0e0;
  background: linear-gradient(135deg, #1B5E20 0%, #2E7D32 100%);
  border-radius: 12px 12px 0 0;
}

.modal-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: white;
}

.close-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  transition: all 0.2s;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.05);
}

/* Modal Body */
.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  color: #333;
}

.modal-body section {
  margin-bottom: 24px;
}

.modal-body section:last-child {
  margin-bottom: 0;
}

.modal-body h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1B5E20;
  margin: 0 0 12px 0;
}

.modal-body p {
  font-size: 14px;
  line-height: 1.6;
  margin: 0 0 12px 0;
  color: #555;
}

.modal-body ul {
  margin: 0;
  padding-left: 20px;
  list-style: none;
}

.modal-body ul li {
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 8px;
  color: #555;
  position: relative;
  padding-left: 20px;
}

.modal-body ul li::before {
  content: '✓';
  position: absolute;
  left: 0;
  color: #2E7D32;
  font-weight: bold;
}

/* Scrollbar Styling */
.modal-body::-webkit-scrollbar {
  width: 8px;
}

.modal-body::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.modal-body::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 4px;
}

.modal-body::-webkit-scrollbar-thumb:hover {
  background: #999;
}

/* Modal Footer */
.modal-footer {
  display: flex;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #e0e0e0;
  background: #f9f9f9;
  justify-content: flex-end;
  border-radius: 0 0 12px 12px;
}

.btn-cancel,
.btn-accept {
  padding: 10px 24px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  min-width: 120px;
}

.btn-cancel {
  background: #f0f0f0;
  color: #333;
  border: 1px solid #ddd;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

.btn-accept {
  background: linear-gradient(135deg, #2E7D32, #1B5E20);
  color: white;
}

.btn-accept:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
}

.btn-accept:active {
  transform: translateY(0);
}

/* Mobile Responsive */
@media (max-width: 640px) {
  .modal-content {
    max-height: 95vh;
    border-radius: 16px 16px 0 0;
  }

  .modal-header {
    padding: 16px;
  }

  .modal-header h2 {
    font-size: 20px;
  }

  .modal-body {
    padding: 16px;
  }

  .modal-footer {
    flex-direction: column-reverse;
    gap: 8px;
  }

  .btn-cancel,
  .btn-accept {
    width: 100%;
  }
}
</style>
