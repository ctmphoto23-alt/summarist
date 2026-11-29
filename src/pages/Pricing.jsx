import { FaFileAlt, FaHandshake, FaSeedling } from 'react-icons/fa'
import illustration from '../assets/pricing-top.png'
import Questions from '../components/Questions.jsx'
import BookSearch from '../components/BookSearch.jsx'
import { pageHref } from '../navigation.js'
import { plans } from '../plans.js'
import './Pricing.css'

export default function Pricing({ user, homeHref, onHome, onNavigate }) {
  return (
    <main className="pricing">
      <header className="pricing__header">
        <a className="pricing__back" href={homeHref} onClick={onHome}>Back</a>
        {user && <BookSearch onNavigate={onNavigate} />}
      </header>
      <section className="pricing__hero">
        <div className="pricing__intro">
          <h1>Get unlimited access to many amazing books to read</h1>
          <p>Turn ordinary moments into amazing learning opportunities</p>
        </div>
        <div className="pricing__illustration-wrap">
          <img className="pricing__illustration" src={illustration} alt="" />
        </div>
      </section>

      <section className="pricing__benefits row" aria-label="Discover Summarist">
        <div className="pricing__benefit">
          <FaFileAlt aria-hidden="true" />
          <p><strong>Key ideas in few min</strong> with many books to read</p>
        </div>
        <div className="pricing__benefit">
          <FaSeedling aria-hidden="true" />
          <p><strong>3 million</strong> people growing with Summarist everyday</p>
        </div>
        <div className="pricing__benefit">
          <FaHandshake aria-hidden="true" />
          <p><strong>Precise recommendations</strong> collections curated by experts</p>
        </div>
      </section>

      <section className="pricing__plans row" aria-labelledby="pricing-plans-heading">
        <h2 id="pricing-plans-heading">Choose the plan that fits you</h2>
        <div className="pricing__plan-list">
          {Object.entries(plans).map(([id, plan], index) => {
            const href = pageHref('checkout', id)
            return (
              <div key={id}>
                {index > 0 && <div className="pricing__separator" aria-hidden="true">or</div>}
                <a className="pricing__plan" href={href} onClick={(event) => onNavigate(event, href)}>
                  <span className="pricing__plan-details">
                    <span className="pricing__plan-name">{plan.name}</span>
                    <span className="pricing__price">{plan.price}</span>
                    <span className="pricing__billing">{plan.billing}</span>
                  </span>
                  <span className="pricing__plan-action">Continue to checkout →</span>
                </a>
              </div>
            )
          })}
        </div>
        <div className="pricing__cta">
          <p>Choose a plan to view the checkout preview. Subscriptions are not available yet.</p>
        </div>
      </section>

      <Questions />
    </main>
  )
}