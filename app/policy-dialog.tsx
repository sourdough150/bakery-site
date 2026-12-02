'use client'

import { useEffect, useRef } from 'react'

export type PolicySection = 'privacy' | 'terms' | 'delivery'
export const TERMS_VERSION = '2026-12-02'

const POLICY_SECTIONS: Array<{ id: PolicySection; label: string }> = [
  { id: 'privacy', label: 'Privacy' },
  { id: 'terms', label: 'Terms' },
  { id: 'delivery', label: 'Delivery' },
]

type Props = {
  section: PolicySection | null
  onSectionChange: (section: PolicySection) => void
  onClose: () => void
  companyName: string
  email: string
  address: string
}

export default function PolicyDialog({
  section,
  onSectionChange,
  onClose,
  companyName,
  email,
  address,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (section && !dialog.open) dialog.showModal()
    if (!section && dialog.open) dialog.close()
  }, [section])

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = POLICY_SECTIONS.findIndex((item) => item.id === section)
    let nextIndex: number | undefined

    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % POLICY_SECTIONS.length
    if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + POLICY_SECTIONS.length) % POLICY_SECTIONS.length
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = POLICY_SECTIONS.length - 1
    if (nextIndex === undefined) return

    event.preventDefault()
    const nextSection = POLICY_SECTIONS[nextIndex]
    onSectionChange(nextSection.id)
    tabRefs.current[nextIndex]?.focus()
  }

  const emailLink = email
    ? <a href={`mailto:${encodeURIComponent(email)}`}>{email}</a>
    : <a href="/contact">the contact form</a>

  return (
    <dialog
      ref={dialogRef}
      className="policy-dialog"
      aria-labelledby="policy-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onClose()
        }
      }}
    >
      <div className="policy-dialog-header">
        <div>
          <span className="eyebrow">THE SOURDOUGH BAKERY</span>
          <h2 id="policy-dialog-title">
            {section === 'privacy' ? 'Privacy notice' : section === 'terms' ? 'Terms of sale' : 'Delivery information'}
          </h2>
        </div>
        <button className="policy-dialog-close" type="button" onClick={onClose} aria-label="Close policy dialog">
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="policy-tabs" role="tablist" aria-label="Store policies" onKeyDown={handleTabKeyDown}>
        {POLICY_SECTIONS.map((item, index) => (
          <button
            key={item.id}
            ref={(element) => { tabRefs.current[index] = element }}
            id={`policy-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={section === item.id}
            aria-controls="policy-panel"
            tabIndex={section === item.id ? 0 : -1}
            onClick={() => onSectionChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        className="policy-content"
        id="policy-panel"
        role="tabpanel"
        aria-labelledby={`policy-tab-${section ?? 'privacy'}`}
        tabIndex={0}
      >
        {section === 'privacy' && (
          <>
            <p className="policy-updated">Last updated: 2 December 2026</p>
            <p>
              {companyName} operates this bakery website in Kampala, Uganda. This notice explains what
              information we receive when you browse the site, send an enquiry, request an order, or
              sign up for bakery news.
            </p>
            <h3>Information we handle</h3>
            <ul>
              <li>
                Contact and custom-order forms may include your name, email address, phone number,
                message, and the product, quantity, date, and fulfilment details you choose to provide.
              </li>
              <li>
                An order request includes your contact details, selected products and quantities, requested
                collection or delivery, and preferred date and time. Delivery requests also include the
                address, area, and any instructions you enter.
              </li>
              <li>
                Newsletter sign-up uses your email address and consent choice. We use a verification
                email before adding an address to the active marketing list. You can unsubscribe at any time.
              </li>
              <li>
                Your browser stores your shopping bag and recent request details locally to support the
                storefront experience. Clearing browser storage removes those locally saved conveniences;
                it does not delete information already sent to the bakery.
              </li>
            </ul>
            <h3>How we use and share it</h3>
            <p>
              We use submitted details to reply to messages, review and confirm order requests, arrange
              fulfilment, provide customer support, and send bakery marketing only to people who have
              verified their subscription. Information is handled by the bakery’s management systems
              and service providers that support hosting, email, and operations. Resend may be used for
              email delivery, and{' '}
              <a href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer">
                Resend’s privacy policy
              </a>{' '}
              explains its handling. Vercel Web Analytics runs in production to report site usage; see{' '}
              <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noopener noreferrer">
                Vercel’s Analytics privacy information
              </a>
              . The site may also load fonts from Google Fonts, images from Unsplash, and the published
              bakery logo from Cloudinary. These services may receive technical connection information
              when your browser requests their resources. Providers may process information on
              infrastructure outside Uganda; exact storage locations depend on their configuration.
            </p>
            <p>
              We do not request payment-card details through this website. Staff provide payment
              instructions after contacting you about a request.
            </p>
            <h3>Retention</h3>
            <p>
              The bakery has provided a seven-day retention period. The record
              categories covered by that target and any necessary operational or legal exceptions are
              still being confirmed. We retain information only as needed to respond, manage a request,
              meet applicable obligations, and resolve disputes.
            </p>
            <h3>Your choices and questions</h3>
            <p>
              You can ask us to access, correct, or delete information you have provided, or withdraw
              marketing consent, by contacting {emailLink}. You may also contact Uganda’s{' '}
              <a href="https://pdpo.go.ug/" target="_blank" rel="noopener noreferrer">
                Personal Data Protection Office
              </a>
              .{address ? ` The business contact address currently published by the bakery is ${address}.` : ''}
            </p>
          </>
        )}
        {section === 'terms' && (
          <>
            <p className="policy-updated">Terms version {TERMS_VERSION}</p>
            <p>
              These terms explain how product listings and order requests work on the website operated
              by {companyName}. Please read them before sending a request.
            </p>
            <h3>Requests and confirmation</h3>
            <p>
              Submitting a request through the website does not mean the bakery has accepted it, reserved
              stock, or confirmed a sale. A staff member will call you to confirm availability, the final
              product price, fulfilment details, and next steps. Custom-order forms are enquiries and
              require separate staff confirmation.
            </p>
            <h3>Prices and payment</h3>
            <p>
              Prices shown online are an estimate until staff confirm the request. Staff will call and
              provide payment instructions. Product payment must be completed before a delivery is sent.
              The delivery fee is payable when the package is received. For collection requests, staff
              will confirm the applicable payment and collection arrangements.
            </p>
            <h3>Customer details and product questions</h3>
            <p>
              Please provide accurate contact and fulfilment details so the bakery can respond. Product
              availability, requested dates, and time slots are subject to staff confirmation. If you have
              an ingredient or allergen question, contact the bakery before placing a request.
            </p>
            <h3>Problems with an order</h3>
            <p>
              If an item is damaged, expired, or different from what you ordered, contact the bakery
              within 12 hours of receiving it. Include your order details, explain the issue, and provide
              supporting evidence where available. The bakery will review the complaint and contact you
              about the outcome. These terms do not promise a particular refund or replacement outcome.
            </p>
            <p>
              To ask about these terms or an order, use {emailLink}. Applicable consumer rights are not
              limited by this notice.
            </p>
          </>
        )}
        {section === 'delivery' && (
          <>
            <p className="policy-updated">Service area: Kampala, Uganda</p>
            <h3>Where we deliver</h3>
            <p>
              Delivery is currently limited to Kampala and nearby areas that the bakery confirms when
              reviewing your request. Staff will confirm whether the address can be served before the
              order is accepted.
            </p>
            {address && <p>Published bakery address: {address}</p>}
            <h3>Scheduling and fees</h3>
            <p>
              You can request a date and time slot at checkout, but it is not confirmed until bakery staff
              contact you. Staff will confirm the delivery fee and arrangements before dispatch. The
              product payment is due before delivery; the delivery fee is due when you receive the package.
            </p>
            <h3>Collection</h3>
            <p>
              Collection can be requested at checkout. Staff will confirm availability, collection
              arrangements, and the applicable payment details by phone.
            </p>
            <h3>Report a problem</h3>
            <p>
              If a product arrives damaged, expired, or different from what you ordered, report it within
              12 hours. Send a message through the website’s contact form or email {emailLink}, explaining
              what happened and including supporting proof.{' '}
              {email
                ? <>The contact form does not accept attachments; email photos or other evidence to {emailLink}.</>
                : 'The contact form does not accept attachments; the bakery team will reply with a way to share proof.'}{' '}
              The bakery will review the complaint and contact you about the outcome.
            </p>
          </>
        )}
      </div>
    </dialog>
  )
}
