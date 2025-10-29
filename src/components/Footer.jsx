import "./Footer.css";
import { Link } from "react-router-dom";
import { useForm, ValidationError } from '@formspree/react';

function Footer(){
    const [state, handleSubmit] = useForm("mjkazklk");
    if (state.succeeded) {
        return <p>Thanks for joining!</p>;
    }
    return (
        <footer>
            <div className="footer-container">
                <div className="footer-links-container">
                    <div className="footer-links">
                        <h2>stay in touch</h2>
                        <a href="https://www.depop.com/presley_archive/">depop</a>
                        <a href="https://www.instagram.com/presley_archive/">instagram</a>
                    </div>
                </div>

                <div className="info-container">
                    <div className="info">
                        <h2>info</h2>
                        <Link to="/info/Shipping">shipping & returns</Link>
                        <Link to="/info/Authenticity">authenticity</Link>
                    </div>
                </div>

                <div className="footer-drawing-container">
                    <div className="footer-drawing">
                        <img src="https://i.postimg.cc/KzsZzV1M/C5978-CA2-2727-4-B23-8-F19-0-B4772841-C6-D.jpg" alt="drawing" />
                    </div>
                </div>
                
                <div className="mailing-container">
                    
                    <form onSubmit={handleSubmit} className="mailing-form" autoComplete="off">
                        <label htmlFor="email" className="sr-only">mailing list</label>
                        <div className="mailing-input-wrapper">
                            <input
                                id="email"
                                type="email"
                                name="email"
                                placeholder="Email"
                                required
                                autoComplete="off"
                                className="mail-box"
                            />
                            <button type="submit" disabled={state.submitting} className="mail-submit" aria-label="Submit email">
                                <span aria-hidden="true" style={{fontSize: '1.2rem', display: 'flex', alignItems: 'center'}}>&#8594;</span>
                            </button>
                        </div>
                        <ValidationError
                            prefix="Email"
                            field="email"
                            errors={state.errors}
                        />
                    </form>
                </div>
            </div>
            <p className="footer-text">© 2025 presley archive</p>
        </footer>

    );

}

export default Footer;