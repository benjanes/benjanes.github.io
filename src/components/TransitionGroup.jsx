import { Children, Component, cloneElement, createElement, isValidElement } from 'react';

// A stand-in for React 15's react-addons-transition-group, which the page
// animations were written against and which no longer exists.
//
// Children are tracked by key. When a child's key disappears, it stays
// rendered (with its last props) until its componentWillLeave(done) calls
// done. Entering children get componentWillEnter(done), children present on
// first mount get componentWillAppear(done), and componentDidEnter /
// componentDidAppear / componentDidLeave are called afterwards when defined.
// The hooks are looked up on the child's instance, so children must be class
// components.

function getChildMapping(children) {
  const mapping = {};
  Children.toArray(children).forEach(child => {
    if (isValidElement(child)) mapping[child.key] = child;
  });
  return mapping;
}

// Keep leaving children in place, in order, around the new ones.
function mergeChildMappings(prev, next) {
  const result = {};
  const pending = [];
  Object.keys(prev).forEach(key => {
    if (key in next) {
      pending.forEach(k => { result[k] = prev[k]; });
      pending.length = 0;
    } else {
      pending.push(key);
    }
  });
  Object.keys(next).forEach(key => { result[key] = next[key]; });
  pending.forEach(k => { result[k] = prev[k]; });
  return result;
}

export default class TransitionGroup extends Component {
  static defaultProps = { component: 'span' };

  constructor(props) {
    super(props);
    this.state = {
      children: getChildMapping(props.children),
      propChildren: props.children,
    };
    this.instances = {};
    this.refCallbacks = {};
    this.transitioning = {};
  }

  static getDerivedStateFromProps(props, state) {
    if (props.children === state.propChildren) return null;
    return {
      children: mergeChildMappings(state.children, getChildMapping(props.children)),
      propChildren: props.children,
    };
  }

  componentDidMount() {
    this.mounted = true;
    Object.keys(this.state.children).forEach(key => this.perform(key, 'Appear'));
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevProps.children === this.props.children) return;
    const next = getChildMapping(this.props.children);
    const prev = prevState.children;
    Object.keys(next).forEach(key => {
      if (!(key in prev) && !this.transitioning[key]) this.perform(key, 'Enter');
    });
    Object.keys(prev).forEach(key => {
      if (!(key in next) && !this.transitioning[key]) this.perform(key, 'Leave');
    });
  }

  componentWillUnmount() {
    this.mounted = false;
  }

  perform(key, phase) {
    this.transitioning[key] = true;
    const instance = this.instances[key];
    const done = () => this.handleDone(key, phase);
    const hook = instance && instance[`componentWill${phase}`];
    if (hook) hook.call(instance, done);
    else done();
  }

  handleDone(key, phase) {
    const instance = this.instances[key];
    const didHook = instance && instance[`componentDid${phase}`];
    if (didHook) didHook.call(instance);
    delete this.transitioning[key];
    if (!this.mounted) return;

    const isCurrent = key in getChildMapping(this.props.children);
    if (phase === 'Leave') {
      // The child came back while it was leaving: bring it back in.
      if (isCurrent) this.perform(key, 'Enter');
      else this.setState(state => {
        const children = { ...state.children };
        delete children[key];
        return { children };
      });
    } else if (!isCurrent) {
      // The child was removed while it was entering or appearing.
      this.perform(key, 'Leave');
    }
  }

  refFor(key) {
    if (!this.refCallbacks[key]) {
      this.refCallbacks[key] = instance => {
        if (instance) this.instances[key] = instance;
        else delete this.instances[key];
      };
    }
    return this.refCallbacks[key];
  }

  render() {
    const { component, children, ...rest } = this.props;
    const rendered = Object.keys(this.state.children).map(key =>
      cloneElement(this.state.children[key], { ref: this.refFor(key) })
    );
    return createElement(component, rest, rendered);
  }
}
