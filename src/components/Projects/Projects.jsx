import './Projects.css';
import Promotional from '../../img/promotional-email.png';
import Newsletter from '../../img/newsletter-email.png';
import Transactional from '../../img/transactional-email.png';
import Operational from '../../img/operational-email.png';
import Cafe from '../../img/cafe.png';
import CurrencyConverter from '../../img/currencyconverter.png';
import { ProjectCard } from './Cards';

function Projects({isFireTheme}) {

   
 
    return (
      <div className='projects-component-container' id='projects'> 
          <h1 className={`projects-h1 ${!isFireTheme ? 'water' : ''}`}>Projects</h1>
          <div className='cards-flex-container'>
            <ProjectCard
                image="path/to/image2.jpg"
                title="Project 1"
                body="Description for project 1."
                author="John Doe"
                date="25/05/23"
                isFireTheme={isFireTheme}
            />

            <ProjectCard
                image={Cafe}
                title="Coffina Cafe"
                body="Responsive react based website made for a coffee shop."
                isFireTheme={isFireTheme}
                useMaterial
            />

<ProjectCard
                image={CurrencyConverter}
                title="Currency Converter"
                body="Currency converter with advanced features created in using react, vite, chart.js and API integration."
                isFireTheme={isFireTheme}
            />

            <ProjectCard
                image={Promotional}
                title="The Amish Craftsman"
                body="Responsive promotional email for a furniture company."
                isFireTheme={isFireTheme}
            />
            <ProjectCard
                image={Newsletter}
                title="World Lens"
                body="Responsive newsletter email for a travel blog website."
                isFireTheme={isFireTheme}
            />
            <ProjectCard
                image={Transactional}
                title="Shopping"
                body="Responsive transactional email after a purchase from an E-commerce website."
                isFireTheme={isFireTheme}
            />
            <ProjectCard
                image={Operational}
                title="Owl Security"
                body="Responsive operational email for resetting user's password."
                isFireTheme={isFireTheme}
            />
          
            <ProjectCard
                image="path/to/image2.jpg"
                title="Project 2"
                body="Description for project 2."
                isFireTheme={isFireTheme}
            />
         
          </div>
      </div>
    );
  }
  
  export default Projects;