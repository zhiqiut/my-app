import { useState, useEffect, useCallback } from 'react'
import './App.css'

function calculate(a, b, op) {
  let result
  switch (op) {
    case '+': result = a + b; break
    case '−': result = a - b; break
    case '×': result = a * b; break
    case '÷': result = b !== 0 ? a / b : 'Error'; break
    default: return b
  }
  if (typeof result === 'number') {
    return parseFloat(result.toPrecision(10))
  }
  return result
}

function formatDisplay(val) {
  if (val === 'Error') return val
  const str = String(val)
  if (str.replace('-', '').replace('.', '').length > 9) {
    return parseFloat(val).toExponential(3)
  }
  return val
}

export default function App() {
  const [display, setDisplay] = useState('0')
  const [expression, setExpression] = useState('')
  const [prevValue, setPrevValue] = useState(null)
  const [operator, setOperator] = useState(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)
  const [pressedKey, setPressedKey] = useState(null)

  const flash = (key) => {
    setPressedKey(key)
    setTimeout(() => setPressedKey(null), 120)
  }

  const handleNumber = useCallback((num) => {
    setDisplay(prev => {
      if (waitingForOperand) {
        setWaitingForOperand(false)
        return String(num)
      }
      return prev === '0' ? String(num) : prev + num
    })
  }, [waitingForOperand])

  const handleDecimal = useCallback(() => {
    if (waitingForOperand) {
      setDisplay('0.')
      setWaitingForOperand(false)
      return
    }
    setDisplay(prev => prev.includes('.') ? prev : prev + '.')
  }, [waitingForOperand])

  const handleOperator = useCallback((op) => {
    const current = parseFloat(display)
    if (prevValue !== null && !waitingForOperand) {
      const result = calculate(prevValue, current, operator)
      setDisplay(String(result))
      setPrevValue(result)
      setExpression(String(result) + ' ' + op)
    } else {
      setPrevValue(current)
      setExpression(display + ' ' + op)
    }
    setOperator(op)
    setWaitingForOperand(true)
  }, [display, prevValue, operator, waitingForOperand])

  const handleEquals = useCallback(() => {
    if (operator === null || waitingForOperand) return
    const current = parseFloat(display)
    const result = calculate(prevValue, current, operator)
    setExpression(expr => expr + ' ' + display + ' =')
    setDisplay(String(result))
    setPrevValue(null)
    setOperator(null)
    setWaitingForOperand(true)
  }, [display, prevValue, operator, waitingForOperand])

  const handleClear = useCallback(() => {
    setDisplay('0')
    setExpression('')
    setPrevValue(null)
    setOperator(null)
    setWaitingForOperand(false)
  }, [])

  const handleToggleSign = useCallback(() => {
    setDisplay(prev => String(parseFloat(prev) * -1))
  }, [])

  const handlePercent = useCallback(() => {
    setDisplay(prev => String(parseFloat(prev) / 100))
  }, [])

  const handleBackspace = useCallback(() => {
    if (waitingForOperand) return
    setDisplay(prev => prev.length > 1 ? prev.slice(0, -1) : '0')
  }, [waitingForOperand])

  useEffect(() => {
    const down = (e) => {
      if (e.key >= '0' && e.key <= '9') { flash(e.key); handleNumber(e.key) }
      else if (e.key === '.') { flash('.'); handleDecimal() }
      else if (e.key === '+') { flash('+'); handleOperator('+') }
      else if (e.key === '-') { flash('−'); handleOperator('−') }
      else if (e.key === '*') { flash('×'); handleOperator('×') }
      else if (e.key === '/') { e.preventDefault(); flash('÷'); handleOperator('÷') }
      else if (e.key === 'Enter' || e.key === '=') { flash('='); handleEquals() }
      else if (e.key === 'Escape') { flash('AC'); handleClear() }
      else if (e.key === 'Backspace') { flash('⌫'); handleBackspace() }
      else if (e.key === '%') { flash('%'); handlePercent() }
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [handleNumber, handleDecimal, handleOperator, handleEquals, handleClear, handleBackspace, handlePercent])

  const displayLen = String(formatDisplay(display)).length
  const fontSize = displayLen > 9 ? '26px' : displayLen > 7 ? '32px' : displayLen > 5 ? '38px' : '46px'

  const buttons = [
    { label: 'AC',  type: 'function', action: () => { flash('AC');  handleClear() } },
    { label: '⌫',   type: 'function', action: () => { flash('⌫');   handleBackspace() } },
    { label: '%',   type: 'function', action: () => { flash('%');   handlePercent() } },
    { label: '÷',   type: 'operator', action: () => { flash('÷');   handleOperator('÷') } },
    { label: '7',   type: 'number',   action: () => { flash('7');   handleNumber('7') } },
    { label: '8',   type: 'number',   action: () => { flash('8');   handleNumber('8') } },
    { label: '9',   type: 'number',   action: () => { flash('9');   handleNumber('9') } },
    { label: '×',   type: 'operator', action: () => { flash('×');   handleOperator('×') } },
    { label: '4',   type: 'number',   action: () => { flash('4');   handleNumber('4') } },
    { label: '5',   type: 'number',   action: () => { flash('5');   handleNumber('5') } },
    { label: '6',   type: 'number',   action: () => { flash('6');   handleNumber('6') } },
    { label: '−',   type: 'operator', action: () => { flash('−');   handleOperator('−') } },
    { label: '1',   type: 'number',   action: () => { flash('1');   handleNumber('1') } },
    { label: '2',   type: 'number',   action: () => { flash('2');   handleNumber('2') } },
    { label: '3',   type: 'number',   action: () => { flash('3');   handleNumber('3') } },
    { label: '+',   type: 'operator', action: () => { flash('+');   handleOperator('+') } },
    { label: '0',   type: 'number',   wide: true, action: () => { flash('0'); handleNumber('0') } },
    { label: '.',   type: 'number',   action: () => { flash('.');   handleDecimal() } },
    { label: '=',   type: 'equals',   action: () => { flash('=');   handleEquals() } },
  ]

  return (
    <div className="calc-wrap">
      <div className="calculator">
        <div className="brand">CALCX · 7</div>

        <div className="display">
          <div className="expression">{expression || '\u00A0'}</div>
          <div className="main-display" style={{ fontSize }}>
            {formatDisplay(display)}
          </div>
        </div>

        <div className="keypad">
          {buttons.map((btn) => (
            <button
              key={btn.label}
              className={[
                'btn',
                `btn-${btn.type}`,
                btn.wide ? 'btn-wide' : '',
                pressedKey === btn.label ? 'pressed' : '',
              ].filter(Boolean).join(' ')}
              onClick={btn.action}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="calc-footer">keyboard supported</div>
      </div>
    </div>
  )
}
