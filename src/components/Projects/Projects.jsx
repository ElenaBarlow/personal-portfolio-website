import './Projects.css';
import inksert from '../../img/inksert.png';
import hollowgrain from '../../img/hollow-grain.png';
import worldlens from '../../img/worldlens.png';
import shopping from '../../img/shopping.png';
import owlsecurity from '../../img/owlsecurity.png';
import coffina from '../../img/coffina.png';
import CurrencyConverter from '../../img/currencyconverter.png';
import { ProjectCard } from './Cards';
import LitText from '../LitText/LitText';

function Projects() {

    return (
      <div className='projects-component-container' id='projects'> 
          <h1 className="projects-h1 section-heading" data-text="Projects"><LitText text="Projects" delay={-2.4} /></h1>
          <div className='cards-flex-container'>
            <ProjectCard
                image={inksert}
                title="Inksert"
                body="Rich Text Editor"
                previewUrl="https://inksert.dev/"
                codeUrl="https://github.com/ElenaBarlow/rich-text-editor"
            />

            <ProjectCard
                image={coffina}
                title="Coffina Cafe"
                body="Responsive react based website made for a coffee shop."
                previewUrl="https://coffina-cafe.pages.dev/"
                codeUrl="https://github.com/ElenaBarlow/Coffina-Cafe"
            />

<ProjectCard
                image={CurrencyConverter}
                title="Currency Converter"
                body="Currency converter with advanced features created in using react, vite, chart.js and API integration."
                previewUrl="https://rate-comparison.pages.dev/"
                codeUrl="https://github.com/ElenaBarlow/currency-converter"
            />

            <ProjectCard
                image={hollowgrain}
                title="Hollow & Grain"
                body="Responsive promotional email for a furniture company."
                previewUrl="https://hollow-and-grain.pages.dev/"
                codeUrl="https://github.com/ElenaBarlow/hollow-and-grain"
            />
            <ProjectCard
                image={worldlens}
                title="World Lens"
                body="Responsive newsletter email for a travel blog website."
                previewUrl="https://world-lens-newsletter.pages.dev/"
                codeUrl="https://github.com/ElenaBarlow/world-lens"
            />
            <ProjectCard
                image={shopping}
                title="Shopping"
                body="Responsive transactional email after a purchase from an E-commerce website."
                previewUrl="https://checkout-mail.pages.dev/"
                codeUrl="https://github.com/ElenaBarlow/shopping"
            />
            <ProjectCard
                image={owlsecurity}
                title="Owl Security"
                body="Responsive operational email for resetting user's password."
                previewUrl="https://owl-security.pages.dev/"
                codeUrl="https://github.com/ElenaBarlow/owl-security"
            />
          </div>
      </div>
    );
  }
  
  export default Projects;