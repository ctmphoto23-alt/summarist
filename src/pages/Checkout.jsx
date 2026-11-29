import { pageHref } from '../navigation.js'
import { plans } from '../plans.js'
import './Checkout.css'

export default function Checkout({ planId, onNavigate }) {
  const plan = Object.hasOwn(plans, planId) ? plans[planId] : null
  const pricingHref = pageHref('pricing')

  return (
    <main className="checkout">
      <div className="checkout__content">
        <a className="checkout__back" href={pricingHref} onClick={(event) => onNavigate(event, pricingHref)}>← Back to plans</a>
        {!plan ? (
          <section className="checkout__invalid">
            <h1>Plan not found</h1>
            <p>Please go back and choose an available plan.</p>
          </section>
        ) : (
          <>
            <h1>Checkout</h1>
            <p className="checkout__notice" role="status">
              Preview only. Your details are not saved. Payments and subscriptions are not available, and payment details cannot be entered.
            </p>
            <div className="checkout__layout">
              <section className="checkout__card" aria-labelledby="checkout-details">
                <h2 id="checkout-details">Your details</h2>
                <div className="checkout__fields">
                  <label>Full name<input type="text" autoComplete="name" placeholder="Your name" /></label>
                  <label>Email address<input type="email" autoComplete="email" placeholder="you@example.com" /></label>
                  <label>Billing address<input type="text" autoComplete="street-address" placeholder="Street address" /></label>
                  <div className="checkout__field-row">
                    <label>City<input type="text" autoComplete="address-level2" placeholder="City" /></label>
                    <label>ZIP or postal code<input type="text" autoComplete="postal-code" placeholder="Postal code" /></label>
                  </div>
                  <label>Country or region<input type="text" autoComplete="country-name" placeholder="Country or region" /></label>
                </div>
                <h2 className="checkout__payment-heading">Payment details</h2>
                <fieldset className="checkout__fields checkout__payment" disabled>
                  <label>Card number<input type="text" placeholder="Card number" /></label>
                  <div className="checkout__field-row">
                    <label>Expiration date<input type="text" placeholder="MM / YY" /></label>
                    <label>Security code<input type="text" placeholder="CVC" /></label>
                  </div>
                </fieldset>
                <button className="btn checkout__submit" type="button" disabled>Payment unavailable</button>
              </section>
              <aside className="checkout__card checkout__summary" aria-labelledby="order-summary">
                <h2 id="order-summary">Order summary</h2>
                <div className="checkout__summary-row"><strong>{plan.name}</strong><span>{plan.price}</span></div>
                <p>{plan.billing}</p>
                <div className="checkout__total"><strong>Due today</strong><strong>{plan.dueToday}</strong></div>
                <p>{plan.terms}</p>
              </aside>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
