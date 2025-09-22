import * as React from 'react';

export default function UpgradeBanner (props) {

  const {banner, onRemoveChat} = props;
  const { popups } = window.drupalSettings.tinode;
  const lang = window.drupalSettings.language;

  //Family without PM want to send a message (PM PU)
  const upgradeAccountTemplate = () => {
    const upgradeAccount = popups?.[lang].upgrade_your_account;

    return <div className='upgradeAccountTemplate'>
              <div className='upgradeAccountTemplate--block'>
                <h3 className='upgradeAccountTemplate--title'>{ upgradeAccount.title }</h3>
                { upgradeAccount.text_1? (
                  <p><i className="material-icons">done</i>{ upgradeAccount.text_1 }</p>
                  ):null }
                { upgradeAccount.text_2? (
                  <p><i className="material-icons">done</i>{ upgradeAccount.text_2 }</p>
                  ):null }
                { upgradeAccount.btn_link? (
                  <a className='button' href={ upgradeAccount.btn_link }>{ upgradeAccount.btn_text }</a>
                ):null }
              </div>
           </div>;
  };

  //Aupair is sending a private message
  const aupairSentMessageTemplate = () => {
    const aupairSentMessage = popups?.[lang].aupair_sent_a_message;

    return <div className='aupairSentMessageTemplate'>
              <div className='aupairSentMessageTemplate--block'>
                <h3 className='aupairSentMessageTemplate--title'>{ aupairSentMessage.title }</h3>
                <p>{ aupairSentMessage.text_1 }</p>
                <p>{ aupairSentMessage.text_2 }</p>
                { aupairSentMessage.btn_link? (
                  <a className='button' href={ aupairSentMessage.btn_link }>{ aupairSentMessage.btn_text }</a>
                ):null }
              </div>
           </div>;
  };

  //Ice is broken for a Family without PM
  const iceBrokenTemplate = () => {
    const iceBroken = popups?.[lang].ice_is_broken;

    return <div className='iceBrokenTemplate'>
              <div className='iceBrokenTemplate--block'>
                <h3 className='iceBrokenTemplate--title'> { iceBroken.title }</h3>
                { iceBroken.text_1? (
                  <p><i className="material-icons">done</i>{ iceBroken.text_1 }</p>
                ):null }
                { iceBroken.text_2? (
                   <p><i className="material-icons">done</i>{ iceBroken.text_2 }</p>
                ):null }
                { iceBroken.btn_link? (
                  <a className='button' href={ popups?.[lang].ice_is_broken.btn_link }>{ popups?.[lang].ice_is_broken.btn_text }</a>
                ):null }
              </div>
           </div>;
  };

  //Ice is broken for aupairs and families with PM
  const iceBrokenPremiumTemplate = () => {
    const iceBrokenPremium = popups?.[lang].pm_ice_is_broken;

    return <div className='iceBrokenPremiumTemplate'>
              <div className='iceBrokenPremiumTemplate--block'>
                <span className='bold'>{ iceBrokenPremium.title }</span>
                <span>{ iceBrokenPremium.text_1 }</span>
              </div>
              { iceBrokenPremium.btn_link? (
                <a className='button' href={ iceBrokenPremium.btn_link }>{ iceBrokenPremium.btn_text }</a>
              ):null }
           </div>;
  };

  //Conversation ended
  const conversationEndedTemplate = () => {
    const conversationEnded = popups?.[lang].conversation_ended;

    return <div className='conversationEndedTemplate'>
              <div className='conversationEndedTemplate--block'>
                <span className='bold'>{ conversationEnded.title }</span>
                <span>{ conversationEnded.text_1 }</span>
              </div>
              { conversationEnded.btn_text? (
                <button className='button' onClick={props.onRemoveChat}>{ conversationEnded.btn_text }</button>
              ):null }
           </div>;
  };


  const text =
        banner === "upgrade" ?
        upgradeAccountTemplate() :
        banner === "iceBrokenPremium" ?
        iceBrokenPremiumTemplate() :
        banner === "iceBroken" ?
        iceBrokenTemplate() :
        banner === 'notInterested' ?
        conversationEndedTemplate() :
        banner === 'aupairSentMessage' ?
        aupairSentMessageTemplate() :
        "banner is not defined...";
  return (<>
            <p className="info-box warning">{text}</p>
          </>);
};

