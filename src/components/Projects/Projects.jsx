import './Projects.css';
import inksert from '../../img/inksert.png';
import hollowgrain from '../../img/hollow-grain.png';
import worldlens from '../../img/worldlens.png';
import shopping from '../../img/shopping.png';
import owlsecurity from '../../img/owlsecurity.png';
import coffina from '../../img/coffina.png';
import crossrate from '../../img/crossrate.png';
import { ProjectCard } from './Cards';
import portfolioWater from '../../img/portfolio-water.png';
import portfolioFire from '../../img/portfolio-fire.png';
import LitText from '../LitText/LitText';



function Projects({isFireTheme}) {
    
  const portfolioShot = isFireTheme ? portfolioWater : portfolioFire;

    return (
      <div className='projects-component-container' id='projects'> 
          <h1 className="projects-h1 section-heading" data-text="Projects"><LitText text="Projects" delay={-2.4} /></h1>
          <div className='cards-flex-container'>
            <ProjectCard
                image={inksert}
                title="Inksert"
                body="A full advanced document editor for developers. Word paste, nested blocks, custom widgets, licensed for use in your own app."
                previewUrl="https://inksert.dev/"
            />

            <ProjectCard
                image={crossrate}
                title="Cross Rate"
                body="Live exchange rates with commission built in, five ranges of price history, and side-by-side comparison."
<<<<<<< HEAD
                previewUrl="https://cross-rate.pages.dev/"
                codeUrl="https://github.com/ElenaBarlow/cross-rate"
=======
                previewUrl="https://rate-comparison.pages.dev/"
<<<<<<< HEAD
                codeUrl="https://154dc90c.cross-rate.pages.dev/"
>>>>>>> 07aab2a (changed to cross rate)
=======
                codeUrl="https://github.com/ElenaBarlow/cross-rate"
>>>>>>> 78b12d9 (changed cross rate again)
            />

            <ProjectCard
                image={owlsecurity}
                title="Owl Security"
                body="Password reset email for a security product. Preheader, a stated 30-minute expiry, and a sample token in the link, never a live one."
                previewUrl="https://owl-security.pages.dev/"
                codeUrl="https://github.com/ElenaBarlow/owl-security"
            />

              <ProjectCard
                image={worldlens}
                title="World Lens"
                body="Weekly newsletter email for a travel blog. Three article cards, and a plain-text version for the clients that won't render HTML."
                previewUrl="https://world-lens-newsletter.pages.dev/"
                codeUrl="https://github.com/ElenaBarlow/world-lens"
            />

            <ProjectCard
                image={hollowgrain}
                title="Hollow & Grain"
                body="Promotional email for a furniture brand. Holds its layout with images off, the stylesheet stripped, and in Outlook."
                previewUrl="https://hollow-and-grain.pages.dev/"
                codeUrl="https://github.com/ElenaBarlow/hollow-and-grain"
            />

            <ProjectCard
                image={shopping}
                title="Shopping"
                body="Order confirmation email with the whole order inside. Line items, shipping, total, addresses, payment, aligned down to 375px."
                previewUrl="https://checkout-mail.pages.dev/"
                codeUrl="https://github.com/ElenaBarlow/shopping"
            />

            <ProjectCard
                image={coffina}
                title="Coffina Cafe"
                body="Responsive React site for a coffee shop, with a menu, photo gallery and a map that loads on demand."
                previewUrl="https://coffina-cafe.pages.dev/"
                codeUrl="https://github.com/ElenaBarlow/Coffina-Cafe"
            />

          <ProjectCard
                image={portfolioShot}
                title="Personal Portfolio"
                body="This site. One component set, two complete themes (water and fire) swapped through a token layer, and motion that pauses when it leaves the screen."
                previewUrl="https://YOUR-PORTFOLIO.pages.dev/"
                codeUrl="https://github.com/ElenaBarlow/personal-portfolio-website"
            />
          </div>
      </div>
    );
  }
  
  export default Projects;