import React, { useState, useEffect } from 'react';
import './Introduction.css';
import '../../PopupFire.scss';
import '../../PopupWater.scss';


function Introduction({ isFireTheme}) {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);


  useEffect(() => {
    if (isPopupOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto'; 
    };
  }, [isPopupOpen]);

  function AccordionItem({ title, description }) {
    const [isOpen, setIsOpen] = useState(false);
  
    const toggleAccordion = () => {
      setIsOpen(!isOpen);
    };
  
    return (
      <div className={`accordion-item ${isOpen ? 'open' : ''} ${!isFireTheme ? 'water' : ''}`}>
        <div className="accordion-item-header" onClick={toggleAccordion}>
          <span className="accordion-item-header-title">{title}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-chevron-down accordion-item-header-icon"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
        <div className="accordion-item-description-wrapper">
          <div className="accordion-item-description">
            <hr />
            <p>{description}</p>
          </div>
        </div>
      </div>
    );
  }
  
  const togglePopup = (event) => {
    if (event) event.preventDefault(); 
  
    if (isPopupOpen) {
      setIsClosing(true);
      setTimeout(() => {
        setIsPopupOpen(false);
        setIsClosing(false);
      }, 300); 
    } else {
      setIsPopupOpen(true);
    }
  };
  
    return (
    <> 
      
      <div className='All-intro-Container' id='about'>
      <div className='pic-container'> <div id='intro-profile-pic' className={`${!isFireTheme ? 'water' : ''}`}></div></div>
        <div className='h-intro-wrapper'>
          <div className='name-h1-name-li-flex'>
            <h1 className={`name-h1 ${!isFireTheme ? 'water' : ''}`}>Hello, I'm</h1>
            <ul className='name-ul'>
              <li className={`name-li ${!isFireTheme ? 'water' : ''}`}>E</li>
              <li className={`name-li ${!isFireTheme ? 'water' : ''}`}>l</li>
              <li className={`name-li ${!isFireTheme ? 'water' : ''}`}>e</li>
              <li className={`name-li ${!isFireTheme ? 'water' : ''}`}>n</li>
              <li className={`name-li ${!isFireTheme ? 'water' : ''}`}>a</li>
            </ul>
          </div>
          
            <h2 className={`name-h2 ${!isFireTheme ? 'water' : ''}`} data-text="Frontend/Email Web Developer">Frontend/Email Web Developer</h2>
          
          <section className='introduction-description-container'>
            <h3 className={`introduction-description-h3 ${!isFireTheme ? 'water' : ''}`}>
              I am a passionate British email and frontend web developer (with firebase experience as backend) with over 2 years of experience crafting responsive, user-friendly interfaces. 
              My strong attention to detail, creativity, and problem-solving skills ensure that every project I tackle is both functional and visually appealing. 
              I am an enthusiastic developer who thrives in collaborative environments, always mindful of deadlines, and committed to delivering high-quality work on time. My skills are ever expanding with new technologies, as I'm a fast learner who is willing to put the work and time into adding more skills. I can quickly and easily learn any technology you or your company uses. 
              With a focus on organization and prioritizing tasks, I bring a blend of patience, dedication, and a friendly approach to every team I join.  
              Let's create something amazing together!
            </h3>
          </section>
          <div id="pop-textcontainer">
          <p className={`about-me-popup ${!isFireTheme ? 'water' : ''}`}> <a href='#popup1' onClick={togglePopup}>Interested to know more about me?</a></p>
          </div>
          {isPopupOpen && (
            <div className="overlay" onClick={togglePopup}>
              <div className={`popup ${isClosing ? 'popup-closing' : ''} ${!isFireTheme ? 'water' : ''}`} onClick={(e) => e.stopPropagation()}>
            {isFireTheme ? (
              <>
                  <div class="fire">
                    <div class="fire-left">
                      <div class="main-fire"></div>
                      <div class="particle-fire"></div>
                    </div>
                    <div class="fire-center">
                      <div class="main-fire"></div>
                      <div class="particle-fire"></div>
                    </div>
                    <div class="fire-right">
                      <div class="main-fire"></div>
                      <div class="particle-fire"></div>
                    </div>
                    <div class="fire-bottom">
                      <div class="main-fire"></div>
                    </div>
                  </div>
              </>
            ) : (
               <>

               
                   <div className="water-wrapper">
                      <div className="water-droplet">
                        <ul className="eye">
                          <li className='eye-li'></li>
                          <li className='eye-li'></li>
                        </ul>
                        <div className="mouth"></div>
                      </div>
                      <ul className="water-ripple">
                        <li></li>
                        <li></li>
                        <li></li>
                        <li></li>
                        <li></li>
                        <li></li>
                      </ul>
                    </div>
               </>
            )}            
            
            <button className={`close ${!isFireTheme ? 'water' : ''}`} onClick={togglePopup}>&times;</button>

		<div className="content">
    <main>

      <quote className={`popup-quote ${!isFireTheme ? 'water' : ''}`}> “Code with purpose, create with passion and make an impact!” </quote>
                  <div className="accordion">
                    <AccordionItem title="How old am I?" description="I'm 26 years old. Like a modern website - I'm adaptive, responsive and scaling to whatever life throws at me." />               
                    <AccordionItem title="Where do I live?" description="I live in the beautiful, vibrant seaside city of Alexandria in Egypt (they call it the mother of the world haha) where I got married. I consider it my second home after my hometown of Brighton in England." />
                    <AccordionItem title="What's my career goals?" description="Employment career goals - build connections, be a valuable addition to whatever company/individual I'm working for, use new technologies, gain more experience and continuously improve my skills day by day (everyone is a student at the end of the day). Personal career goals - working and creating a large scale, full-stack app that will make a huge impact and be beneficial to people all over the world to use. I already have an idea in mind so I need dedicated time and financial means to fund this endeavour to make it come to the world in the near future." />
                    <AccordionItem title="What are my strengths and unique things about me?" description="I'm a fun, friendly, social, team player and easy going individual who tries to bring an interesting twist to whatever I do. I'm a strong willed person, if I want to pursue something I'm fond of then I'll do anything I can to achieve it. I have a good ethic code I stick to and I consider myself a quick minded problem solver. I'm very flexible and open to new possibilities and opportunities, and adapt to them accordingly. I'll be a solid fit to your team and deliver top-notch, high quality products." />
                    <AccordionItem title="Why did I become a web developer?" description="I like things that bring out my creative side that are going to be of good use to other people. I'm always excited to learn and keep up to date with new technologies regarding programming. I like the challenges and problem solving that come from programming, nothing beats the rush I feel after finally fixing a time consuming bug. I have a firmness of purpose, so when I look around and see people asking for an app that can solve their problems it makes me want to create that for them." />
                    <AccordionItem title="Speaking of bugs, how do I handle a bug that I'm having difficulty with?" description="Similar to life's difficulties, bugs can be very frustrating. I believe that they shouldn't stop me from progressing and instead they should be addressed and solved (I believe every problem has a solution). I am a very determined person so if there is a persistently pesky bug I'm having trouble with then I don't rest until I solve it, because I take it as challenge. I will look for any method and think of any solution to solve it." />
                    <AccordionItem 
  title="How do I handle email design and marketing?" 
  description={
    <div>
      I provide comprehensive email design and marketing solutions to help your business thrive. For email design, I create custom templates tailored to your brand, whether you have a specific design in mind or need a fresh concept.
      <ul className='popup-email'>
      In terms of email marketing, I leverage platforms such as HubSpot and Mailchimp to craft and execute strategic email campaigns. This includes:
        <li><strong>*Personalized Campaigns:</strong> Segmenting your audience to send targeted messages that resonate with different customer groups.</li>
        <li><strong>*Automated Workflows:</strong> Setting up automated sequences for welcome emails, follow-ups, and re-engagement to keep your audience engaged and drive conversions.</li>
        <li><strong>*Performance Tracking:</strong> Analyzing campaign performance with detailed reports to continually optimize and improve engagement and ROI.</li>
        <li><strong>*A/B Testing:</strong> Conducting A/B tests on subject lines, content, and calls-to-action to identify what works best and refine strategies accordingly.</li>
        <li><strong>*Lead Nurturing:</strong> Designing drip campaigns that nurture leads through the sales funnel with relevant and timely content.</li>
      </ul>
      My goal is to help you maximize your email marketing potential, increase customer engagement, and ultimately drive business growth through well-crafted and effective email strategies.
    </div>
  }
/>
                    <AccordionItem title="If I were a frontend framework, which framework would I be?" description="'Svelte', why? Well, Svelte is like the minimalist artist who believes less is more. They’re all about simplicity, elegance, and doing things in the most efficient way possible. Svelte is like that friend who always has the latest gadget but somehow keeps their lifestyle clutter-free and their life stress-free." />
                    <AccordionItem title="What's the biggest project I'm currently working on?" description="I am currently working on a big E-commerce project that is similar to Ebay. It has very advanced and complex features such as user authentication (login, signup and forget password), selling and buying items with detailed information,  real time chat between users, profile update, detailed search parameters, product reviews from users, payment method and much more. I will add it to my project section as soon as I am done with it, stay tuned!" />
                    <AccordionItem title="What's my method for staying productive?" description="I try to create a fitting environment by eliminating distractions and set goals to accomplish daily. I've spent a lot of time building a daily routine that keeps me productive.. I make sure I do things in an organised and dedicated way, that I can also adapt if something unexpected comes up. I find things to reaffirm my purpose throughout the day and find motivation in what I'm focusing on. " />
                    <AccordionItem title="What are my hobbies? What do I do when I'm not coding?" description="I like learning new languages (I speak Spanish and Arabic), reading comics and self improvement books, writing, playing videogames and finding new recipes from other countries to try and cook." />
                    <AccordionItem title="What other things do I enjoy outside of my career?" description="I enjoy researching about other countries and cultures, as I'm planning to go on a journey to travel the world. I keep a balance of striving every day to build more discpline and strengthen my character while allocating time to spend with family and friends." />
                    <AccordionItem title="What's my general life goals?" description="My goals are to move to a country that satisfies my needs and aligns with my personal morals, build a family with strong bonds, gain financial independence by building my own business and spend every day doing things that help me achieve my aspirations and make my life more enjoyable." />
        
                  </div>

                  <span className='popup-emoji'>{isFireTheme ? '🔥' : '🌊'} </span>
                </main>
		</div>
	</div>
</div> 
)}
        </div> 
      </div>
      
  
            <div className={`download-btn-container ${!isFireTheme ? 'water' : ''} `}> 
            {isFireTheme ? (
               <>
                  <a href='cv.jpg' download={'cv.jpg'}> 
                    <button className="btn" type="button">
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__p"></span>
                        <span className="btn__text">Download CV</span>
                    </button>
                    </a>
                    <svg className="effects" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <filter id="fire">
                                <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
                                <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="fire" />
                                <feBlend in="SourceGraphic" in2="fire" />
                            </filter>
                        </defs>
                    </svg>
                  </>
            ) : (
                 <>
                  <div class="box">
                  <a href='cv.jpg' download={'cv.jpg'}> 
                    <span className='cv-water'>Download<br />CV</span>
                    <i></i>
                    </a>
                  </div>
                 </>
            )}
        </div>
    </>
  );
}

export default Introduction;
