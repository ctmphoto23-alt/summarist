import { useState } from 'react'
import { FaFileAlt, FaHandshake, FaSeedling } from 'react-icons/fa'
import illustration from '../assets/pricing-top.png'
import Questions from '../components/Questions.jsx'
import BookSearch from '../components/BookSearch.jsx'
import './Pricing.css'

export default function Pricing({ homeHref, onHome, onNavigate }) {
  const [selectedPlan, setSelectedPlan] = useState('yearly')

  return (
    <main className="pricing">
      <header className="pricing__header">
        <a className="pricing__back" href={homeHref} onClick={onHome}>Back</a>
        <BookSearch onNavigate={onNavigate} />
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
        <fieldset className="pricing__plan-list" aria-labelledby="pricing-plans-heading">
          <label className={`pricing__plan${selectedPlan === 'yearly' ? ' pricing__plan--selected' : ''}`}>
            <input type="radio" name="plan" value="yearly" checked={selectedPlan === 'yearly'} onChange={() => setSelectedPlan('yearly')} />
            <span className="pricing__plan-details">
              <span className="pricing__plan-name">Premium Plus Yearly</span>
              <span className="pricing__price">$99.99/year</span>
              <span className="pricing__billing">7-day free trial included</span>
            </span>
          </label>
          <div className="pricing__separator" aria-hidden="true">or</div>
          <label className={`pricing__plan${selectedPlan === 'monthly' ? ' pricing__plan--selected' : ''}`}>
            <input type="radio" name="plan" value="monthly" checked={selectedPlan === 'monthly'} onChange={() => setSelectedPlan('monthly')} />
            <span className="pricing__plan-details">
              <span className="pricing__plan-name">Premium Monthly</span>
              <span className="pricing__price">$9.99/month</span>
              <span className="pricing__billing">No trial included</span>
            </span>
          </label>
        </fieldset>
        <div className="pricing__cta">
          <button type="button" className="btn pricing__cta-link">Start your free 7-day trial</button>
          <p>Cancel your trial at any time before it ends, and you won’t be charged.</p>
        </div>
      </section>

      <Questions />
    </main>
  )
}