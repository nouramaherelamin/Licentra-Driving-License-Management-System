import { useState } from 'react';
import { Link } from 'react-router-dom';

const FAQ_RESPONSES = [
  {
    keywords: ['renew', 'renewal', 'expire'],
    reply: 'License renewals require an eligible license within the renewal window, passing the Vision test, and settling the EGP renewal fee in the Citizen Portal.',
  },
  {
    keywords: ['test', 'exam', 'vision', 'written', 'practical'],
    reply: 'DVLD examinations follow a strict sequence: Vision Test → Written Theory Test → Practical Driving Test. You can view fees on Driving Tests and book available slots in your Citizen Portal.',
  },
  {
    keywords: ['international', 'idp', 'abroad'],
    reply: 'International Driving Permits (IDP) require an active, non-detained Class 3 local license and a 4-part Latin name on your citizen profile.',
  },
  {
    keywords: ['fee', 'price', 'cost', 'egp'],
    reply: 'All official fees are computed server-side in EGP by the DVLD backend. Check the Services or License Classes pages for live official fees.',
  },
];

export default function ChatWidgetModal({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Welcome to Licentra DVLD Help Guide! Live agent chat is not yet connected to a backend messaging service, but I can answer common questions about licensing, exams, and portals.',
    },
  ]);
  const [input, setInput] = useState('');

  if (!isOpen) return null;

  const handleSend = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    const lower = text.toLowerCase();
    const matched = FAQ_RESPONSES.find((item) => item.keywords.some((k) => lower.includes(k)));
    const reply = matched
      ? matched.reply
      : 'Live support chat backend is coming soon. For official assistance, please visit a DVLD branch or call +20 123 456 7890 (Sun–Thu, 8:00 AM – 4:00 PM).';

    setMessages((prev) => [...prev, { sender: 'user', text }, { sender: 'bot', text: reply }]);
    setInput('');
  };

  return (
    <div
      className="modal fade show d-block"
      style={{ backgroundColor: 'rgba(10, 25, 47, 0.55)', zIndex: 'var(--z-modal, 1060)' }}
      onClick={onClose}
    >
      <div className="modal-dialog modal-dialog-centered licentra-modal-animate" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
          <div className="modal-header bg-navy text-white px-4 py-3">
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-headset fs-4 text-red" />
              <div>
                <h6 className="mb-0 fw-bold text-white">Licentra Portal Assistant</h6>
                <small className="text-white-50">Local FAQ Guide (Live Agent Chat Coming Soon)</small>
              </div>
            </div>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} aria-label="Close" />
          </div>

          <div className="modal-body p-3" style={{ height: '340px', overflowY: 'auto' }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`d-flex mb-3 ${m.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}
              >
                <div
                  className={`p-3 rounded-3 small ${
                    m.sender === 'user' ? 'bg-danger text-white' : 'bg-light text-dark border'
                  }`}
                  style={{ maxWidth: '82%' }}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="modal-footer border-top p-3 flex-column align-items-stretch gap-2">
            <form onSubmit={handleSend} className="d-flex gap-2">
              <input
                type="text"
                className="form-control"
                placeholder="Ask about renewal, tests, fees, or IDP..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button type="submit" className="btn btn-licentra-primary px-3">
                <i className="bi bi-send-fill" />
              </button>
            </form>
            <div className="d-flex justify-content-between small text-muted">
              <span>Need to apply online?</span>
              <Link to="/apply" onClick={onClose} className="text-red fw-semibold text-decoration-none">
                Go to Application Wizard &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
