import React from 'react'
import { getProjects } from '../../Services/Api'
import ProjectCard from '../Projects/ProjectCard'

const Projects = () => {
  const [projects, setProjects] = React.useState([])

  React.useEffect(() => {
    getProjects().then((data) => setProjects(data))
  }, [])

  return (
    <div>
      <h1>Projetos</h1>
      {projects.map((project) => (
        <ProjectCard key={project.id} {...project} />
      ))}
    </div>
  )
}

export default Projects