import {Component,type ReactNode} from 'react';
export default class SectionBoundary extends Component<{children:ReactNode;route:string},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return {failed:true};}
 componentDidUpdate(previous:{route:string}){if(this.state.failed&&previous.route!==this.props.route)this.setState({failed:false});}
 render(){return this.state.failed?<main className="learning-home" role="alert"><h1>This section could not open.</h1><p>Your confirmed progress is safe. Reload to download the section again. Unsent work is not confirmed saved.</p><button className="v2-button" onClick={()=>location.reload()}>Reload section</button><p><a href="/">Return home</a></p></main>:this.props.children;}
}
