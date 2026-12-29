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

            />

            <ProjectCard
                image={coffina}
                title="Coffina Cafe"
                body="Responsive react based website made for a coffee shop."
            />

<ProjectCard
                image={CurrencyConverter}
                title="Currency Converter"
                body="Currency converter with advanced features created in using react, vite, chart.js and API integration."
            />

            <ProjectCard
                image={hollowgrain}
                title="Hollow & Grain"
                body="Responsive promotional email for a furniture company."
            />
            <ProjectCard
                image={worldlens}
                title="World Lens"
                body="Responsive newsletter email for a travel blog website."
            />
            <ProjectCard
                image={shopping}
                title="Shopping"
                body="Responsive transactional email after a purchase from an E-commerce website."
            />
            <ProjectCard
                image={owlsecurity}
                title="Owl Security"
                body="Responsive operational email for resetting user's password."
            />
          
            <ProjectCard
                image="path/to/image2.jpg"
                title="Project 2"
                body="Description for project 2."
            />
         
          </div>
      </div>
    );
  }
  
  export default Projects;