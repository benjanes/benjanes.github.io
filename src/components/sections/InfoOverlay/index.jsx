import { gsap } from 'gsap';
import { Component } from 'react';
import ProjectLinks from '../ProjectLinks';
import { styles } from './styles.module.scss';

export default class InfoOverlay extends Component {
	constructor(props) {
		super(props);
		this.handleClick = this.handleClick.bind(this);
	}

	componentWillEnter(next) {
		gsap.fromTo(this.$root, { x: '-100%' }, { duration: 0.4, x: '0%', onComplete: next });
	}

	componentWillLeave(next) {
		gsap.fromTo(this.$root, { x: '0%' }, { duration: 0.4, x: '-100%', onComplete: next });
	}

	handleClick() {
		this.props.setShowOverlay(false);
	}

	render() {
		const detail = this.props.detail;
		return (
			<div ref={ el => { this.$root = el; } } className={ styles }>
				<div className='close-btn'>
					<button onClick={ this.handleClick }>
						X
					</button>
				</div>
				<h2>{ detail.title }</h2>
				<p>{ detail.desc }</p>
				<ProjectLinks content={ detail } />
			</div>
		)
	}

}
