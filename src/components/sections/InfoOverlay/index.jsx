import { gsap } from 'gsap';
import { Component } from 'react';
import ProjectLinks from '../ProjectLinks';
import { PhotoInfo } from '../PhotoCard';
import { Desc } from '../ContentCard';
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
		// A photo card's detail (see PhotoCard) has an img and no title.
		// Photos (Strava, Instagram) have no title; work cards with a picture do.
		if (detail.img && !detail.title) return (
			<div ref={ el => { this.$root = el; } } className={ `${styles} photo-overlay` }>
				<div className='close-btn'>
					<button onClick={ this.handleClick }>
						X
					</button>
				</div>
				<img src={ detail.img } alt={ detail.caption || detail.activity || '' } />
				<PhotoInfo photo={ detail } />
			</div>
		);
		return (
			<div ref={ el => { this.$root = el; } } className={ styles }>
				<div className='close-btn'>
					<button onClick={ this.handleClick }>
						X
					</button>
				</div>
				<h2>{ detail.title }</h2>
				<Desc content={ detail } />
				<ProjectLinks content={ detail } />
			</div>
		)
	}

}
