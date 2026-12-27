import React from 'react';
import './Services.css';
import { ServiceCard } from '../Projects/Cards';
import LitText from '../LitText/LitText';

function Services() {
  const frontendServices = [
    { title: "Responsive Web Design and Development", body: "I build for the desktop first, then take it all the way down to a 320px phone. It has to hold at every width in between, not just the two ends." },
    { title: "React web applications", body: "Interfaces that do real work in the browser rather than just displaying content. State that survives a reload, keyboard and focus handled properly, and components that stay predictable as the app grows." },
    { title: "Custom text editors", body: "I built a rich text editor from scratch and sell it as a product. If your app needs real text input, an email builder, notes, or a CMS field that has to do more than a textarea, that is the work I know best." },
    { title: "Design implementation", body: "The design you drew is the page that ships. Spacing, type scale, focus and hover states, plus the empty and loading cases nobody drew, handled without you having to ask." },
    { title: "Fixing existing sites", body: "Someone else built it, it mostly works, and nobody can tell you why the thing you need changed is the way it is. I go into code I did not write, find the actual cause, and fix it without rebuilding the parts that already work." },
    { title: "Accessibility", body: "Sites that work with a keyboard, a screen reader and a zoomed browser, not just a mouse. It is a legal requirement for public sector work and for a lot of larger companies, and most sites fail it without anyone noticing." },
    { title: "Performance Optimization", body: "Speed work that starts with measuring instead of a checklist. Smaller images and lazy loading are the easy half, and your build tool already minifies everything. The rest is finding the one thing on the page that is actually costing you, which no checklist will tell you." },
    { title: "Maintenance and support", body: "Sites rot quietly. A dependency updates, something upstream changes, and a page that worked last month stops working. I keep it running, handle the small fixes, and tell you when something needs real work instead of a patch." },
    { title: "Firebase Integration", body: "The whole app, not just the front of it. Accounts, a database, file storage and hosting, without you having to set up a server or hire a backend developer as well." },
  ];

  const emailServices = [
    { title: "Responsive email templates", body: "Emails that look the same in Outlook as they do in Gmail. Outlook renders with Word, so there is no flexbox, no grid, and a lot of modern CSS silently breaks. Getting a design to survive that is most of the job, and it is the part clients usually find out about after launch." },
    { title: "Email platform integration", body: "The template gets built inside Mailchimp or HubSpot properly, not pasted in as one block of HTML. Merge tags, repeatable product blocks and conditional content, so the marketing team can edit it themselves without coming back to you every time." },
    { title: "Email client testing", body: "Every send checked across Outlook, Gmail, Apple Mail and the rest before it goes out, using Litmus and Email on Acid. Outlook alone breaks layouts that look perfect everywhere else, and you find out when the campaign is already in someone's inbox." },
    { title: "Automated Email Workflows", body: "Welcome sequences, onboarding and win-back flows, built in Mailchimp or HubSpot so they run without anyone having to remember to send them. Triggers, delays and conditions, tested before they go live, because a broken automation fires at three in the morning and nobody notices for a week." },
    { title: "Email deliverability", body: "SPF and DKIM records set up correctly, so the sending domain is trusted and the emails land in the inbox instead of the spam folder. Most campaigns that fail are not badly designed, they are missing records that were never set up in the first place." },
  ];

  return (
    <div className='services-component-container' id='services'>
      <h1 className="services-h1 section-heading" data-text="Services"><LitText text="Services" delay={-4.1} /></h1>

      <h2 className="services-h2">Frontend/Backend Development</h2>
      <div className="services-grid">
        {frontendServices.map((service, index) => (
          <ServiceCard key={index} title={service.title} body={service.body} />
        ))}
      </div>

      <h2 className="services-h2">Email Development</h2>
      <div className="services-grid">
        {emailServices.map((service, index) => (
          <ServiceCard key={index} title={service.title} body={service.body} />
        ))}
      </div>
    </div>
  );
}

export default Services;