import React from 'react'
import { ModeToggle } from './components/ui/mode-toggle'
import { Button } from './components/ui/button'

const App = () => {
  return (
    <div className='text-red-500 font-bold text'>
      <Button>Click me</Button>
      <ModeToggle />
    </div>
  )
}

export default App